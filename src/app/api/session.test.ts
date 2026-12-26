import axios, { AxiosError } from 'axios';
import type {
  AxiosAdapter,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { authApi } from '@/entities/auth/api';
import { useAuth } from '@/entities/auth/model/use-auth';
import type { TUser } from '@/entities/auth/types';
import { useCabinetDrafts } from '@/features/personal-cabinet/model/cabinet-drafts';
import { useMedicalNoteDrafts } from '@/features/personal-cabinet/model/medical-note-drafts';
import { usePsychologistView } from '@/features/personal-cabinet/model/psychologist-view';
import { $api, $serviceClient } from '@/shared/api/http';

import { setupCabinetSession } from './setup-cabinet-session';
import { setupSession } from './setup-session';

const user = {
  id: 'test-user',
  first_name: 'Иван',
  last_name: 'Иванов',
  middle_name: null,
  phone_number: '+79990000000',
  email: 'student@example.com',
  social_media: null,
  study_group: null,
  roles: [{ code: 'user', name: 'Пользователь', description: null }],
} satisfies TUser;
const credentials = { email: user.email, password: 'LocalDemo123!' };
const registration = {
  ...credentials,
  first_name: user.first_name,
  last_name: user.last_name,
  phone_number: user.phone_number,
};
const signedIn = { isAuth: true, user };
const signedOut = { isAuth: false, user: null };

const success =
  (data: unknown = user, status = 200) =>
  (config: InternalAxiosRequestConfig): AxiosResponse => ({
    config,
    status,
    statusText: String(status),
    headers: {},
    data,
  });

const failure =
  (status: number) =>
  (config: InternalAxiosRequestConfig): never => {
    throw new AxiosError('Request failed', undefined, config, undefined, {
      ...success(null)(config),
      status,
      statusText: String(status),
    });
  };

const networkFailure = (config: InternalAxiosRequestConfig): never => {
  throw new AxiosError('Network Error', 'ERR_NETWORK', config);
};

const respond = vi.fn<
  (config: InternalAxiosRequestConfig) => AxiosResponse | Promise<AxiosResponse>
>((config) => {
  throw new Error(`Неожиданный запрос: ${axios.getUri(config)}`);
});
const requests = () =>
  respond.mock.calls.map(
    ([config]) => `${config.method ?? ''} ${axios.getUri(config)}`,
  );
const testAdapter: AxiosAdapter = async (config) => {
  expect(config.withCredentials).toBe(true);
  return respond(config);
};

const expectRequestBody = (body: object, index = -1) => {
  const serialized: unknown = respond.mock.calls.at(index)?.[0].data;
  if (typeof serialized !== 'string') {
    throw new TypeError('Ожидалось тело запроса в JSON');
  }
  expect(JSON.parse(serialized)).toStrictEqual(body);
};

beforeEach(() => {
  vi.stubGlobal('localStorage', sessionStorage);
  respond.mockReset();
  const restoreClients = [$api, $serviceClient].map(({ defaults }) => {
    const { adapter, baseURL } = defaults;
    defaults.adapter = testAdapter;
    defaults.baseURL = '/api/';
    return () => {
      if (adapter === undefined) delete defaults.adapter;
      else defaults.adapter = adapter;
      if (baseURL === undefined) delete defaults.baseURL;
      else defaults.baseURL = baseURL;
    };
  });
  const stopSession = setupSession();

  return () => {
    stopSession();
    useAuth.getState().resetSession();
    vi.unstubAllGlobals();
    for (const restore of restoreClients) restore();
  };
});

describe('Вход и регистрация', () => {
  it.each([
    {
      action: 'входа',
      path: 'login',
      body: credentials,
      status: 200,
      request: () =>
        useAuth.getState().login(credentials.email, credentials.password),
    },
    {
      action: 'регистрации',
      path: 'register',
      body: registration,
      status: 201,
      request: () => useAuth.getState().registration(registration),
    },
  ])(
    'создаёт сессию из ответа API после $action',
    async ({ path, body, request, status }) => {
      respond.mockImplementationOnce(success(user, status));

      await expect(request()).resolves.toStrictEqual(user);

      expect(requests()).toStrictEqual([`post /api/users/${path}`]);
      expectRequestBody(body);
      expect(useAuth.getState()).toMatchObject(signedIn);
    },
  );

  it('передаёт отказ во входе без обращения к refresh', async () => {
    respond.mockImplementationOnce(failure(401));

    await expect(
      useAuth.getState().login(credentials.email, 'WrongPassword!'),
    ).rejects.toMatchObject({ response: { status: 401 } });

    expect(requests()).toStrictEqual(['post /api/users/login']);
    expect(useAuth.getState()).toMatchObject(signedOut);
  });
});

describe('Восстановление и смена пароля', () => {
  const passwordReset = {
    token: 'demo-token',
    new_password: 'NewPassword123!',
  };

  it.each([
    {
      action: 'запрос письма',
      path: '/users/password-reset/request',
      body: { email: user.email },
      request: () => authApi.requestPasswordReset({ email: user.email }),
    },
    {
      action: 'сброс пароля по токену',
      path: '/users/password-reset/confirm',
      body: passwordReset,
      request: () => authApi.resetPassword(passwordReset),
    },
  ])('отправляет $action через API', async ({ path, body, request }) => {
    const result = { message: 'Запрос выполнен' };
    respond.mockImplementationOnce(success(result));

    await expect(request()).resolves.toStrictEqual(result);

    expect(requests()).toStrictEqual([`post /api${path}`]);
    expectRequestBody(body);
  });

  it('повторяет смену пароля с теми же данными после refresh', async () => {
    const body = {
      old_password: credentials.password,
      new_password: 'NewPassword123!',
    };
    const result = { message: 'Пароль успешно изменён' };
    useAuth.setState(signedIn);
    respond
      .mockImplementationOnce(failure(401))
      .mockImplementationOnce(success())
      .mockImplementationOnce(success(result));

    await expect(authApi.updatePassword(body)).resolves.toStrictEqual(result);

    expect(requests()).toStrictEqual([
      'post /api/users/me/password',
      'post /api/users/refresh',
      'post /api/users/me/password',
    ]);
    expectRequestBody(body, 0);
    expectRequestBody(body);
    expect(useAuth.getState()).toMatchObject(signedIn);
  });
});

describe('Обновление сессии', () => {
  it('после refresh повторяет проверку пользователя с истёкшей access cookie', async () => {
    respond
      .mockImplementationOnce(failure(401))
      .mockImplementationOnce(success())
      .mockImplementationOnce(success());

    await expect(useAuth.getState().getUser()).resolves.toStrictEqual(user);

    expect(requests()).toStrictEqual([
      'get /api/users/user',
      'post /api/users/refresh',
      'get /api/users/user',
    ]);
    expect(useAuth.getState()).toMatchObject(signedIn);
  });

  it('объединяет параллельные проверки пользователя в один запрос', async () => {
    respond.mockImplementationOnce(success()).mockImplementationOnce(success());
    const { getUser } = useAuth.getState();

    await expect(Promise.all([getUser(), getUser()])).resolves.toStrictEqual([
      user,
      user,
    ]);
    expect(requests()).toStrictEqual(['get /api/users/user']);

    await getUser();
    expect(requests()).toStrictEqual([
      'get /api/users/user',
      'get /api/users/user',
    ]);
  });

  it('использует один refresh для параллельных запросов и повторяет оба', async () => {
    respond
      .mockImplementationOnce(failure(401))
      .mockImplementationOnce(failure(401))
      .mockImplementationOnce(async (config) => {
        // Оба ответа 401 должны дойти до перехватчика до завершения refresh
        await new Promise<void>((resolve) => {
          setTimeout(resolve, 0);
        });
        return success()(config);
      })
      .mockImplementationOnce(success([]))
      .mockImplementationOnce(success());

    await expect(
      Promise.all([$api.get('/appointments/'), authApi.getUser()]),
    ).resolves.toMatchObject([{ data: [] }, user]);

    const sentRequests = requests();
    expect(sentRequests).toHaveLength(5);
    expect(sentRequests.slice(0, 3)).toStrictEqual([
      'get /api/appointments/',
      'get /api/users/user',
      'post /api/users/refresh',
    ]);
    expect(sentRequests.slice(3)).toStrictEqual(
      expect.arrayContaining(['get /api/appointments/', 'get /api/users/user']),
    );
  });

  it('после refresh отменённый запрос не отправляется повторно', async () => {
    const controller = new AbortController();
    useAuth.setState(signedIn);
    respond
      .mockImplementationOnce(failure(401))
      .mockImplementationOnce((config) => {
        controller.abort();
        return success()(config);
      });

    await expect(
      $api.get('/appointments/', { signal: controller.signal }),
    ).rejects.toMatchObject({ code: 'ERR_CANCELED' });

    expect(requests()).toStrictEqual([
      'get /api/appointments/',
      'post /api/users/refresh',
    ]);
    expect(useAuth.getState()).toMatchObject(signedIn);
  });

  it('завершает сессию, когда API отклоняет refresh с 401', async () => {
    useAuth.setState(signedIn);
    respond
      .mockImplementationOnce(failure(401))
      .mockImplementationOnce(failure(401));

    await expect(useAuth.getState().getUser()).rejects.toMatchObject({
      response: { status: 401 },
    });

    expect(requests()).toStrictEqual([
      'get /api/users/user',
      'post /api/users/refresh',
    ]);
    expect(useAuth.getState()).toMatchObject(signedOut);
  });

  it.each([
    { kind: 'сеть', reply: networkFailure, error: { code: 'ERR_NETWORK' } },
    {
      kind: 'сервер',
      reply: failure(503),
      error: { response: { status: 503 } },
    },
  ])(
    'сохраняет сессию при временном сбое refresh ($kind) и позволяет повторить запрос',
    async ({ reply, error }) => {
      useAuth.setState(signedIn);
      respond
        .mockImplementationOnce(failure(401))
        .mockImplementationOnce(reply)
        .mockImplementationOnce(failure(401))
        .mockImplementationOnce(success())
        .mockImplementationOnce(success([]));

      await expect($api.get('/appointments/')).rejects.toMatchObject(error);

      expect(useAuth.getState()).toMatchObject(signedIn);

      await expect($api.get('/appointments/')).resolves.toMatchObject({
        data: [],
      });
      expect(requests()).toStrictEqual([
        'get /api/appointments/',
        'post /api/users/refresh',
        'get /api/appointments/',
        'post /api/users/refresh',
        'get /api/appointments/',
      ]);
    },
  );

  it('завершает сессию при повторном 401 после успешного refresh', async () => {
    useAuth.setState(signedIn);
    respond
      .mockImplementationOnce(failure(401))
      .mockImplementationOnce(success())
      .mockImplementationOnce(failure(401));

    await expect($api.get('/appointments/')).rejects.toMatchObject({
      response: { status: 401 },
    });

    expect(requests()).toStrictEqual([
      'get /api/appointments/',
      'post /api/users/refresh',
      'get /api/appointments/',
    ]);
    expect(useAuth.getState()).toMatchObject(signedOut);
  });

  it('сохраняет сессию без refresh при отказе в доступе с 403', async () => {
    useAuth.setState(signedIn);
    respond.mockImplementationOnce(failure(403));

    await expect($api.get('/appointments/')).rejects.toMatchObject({
      response: { status: 403 },
    });

    expect(requests()).toStrictEqual(['get /api/appointments/']);
    expect(useAuth.getState()).toMatchObject(signedIn);
  });
});

describe('Выход и смена пользователя', () => {
  it('сохраняет сессию при сбое API и завершает её после успешного выхода', async () => {
    useAuth.setState(signedIn);
    respond
      .mockImplementationOnce(failure(503))
      .mockImplementationOnce(
        success({ message: 'Успешный выход из системы' }),
      );
    const { logOut } = useAuth.getState();

    await expect(logOut()).rejects.toMatchObject({ response: { status: 503 } });
    expect(useAuth.getState()).toMatchObject(signedIn);

    await expect(logOut()).resolves.toBeUndefined();
    expect(requests()).toStrictEqual([
      'post /api/users/logout',
      'post /api/users/logout',
    ]);
    expect(useAuth.getState()).toMatchObject(signedOut);
  });

  it('очищает черновики кабинета и фильтры при смене пользователя', () => {
    useAuth.setState(signedIn);
    const stopCabinetSession = setupCabinetSession();

    try {
      useCabinetDrafts.getState().setProfile({ first_name: 'Черновик' });
      useMedicalNoteDrafts.getState().setDraft('record', {
        text: 'Черновик',
        version: 1,
      });
      usePsychologistView.getState().setSearchQuery('Поиск');

      useAuth.setState({ user: { ...user, middle_name: 'Иванович' } });
      expect(useCabinetDrafts.getState().profile).toStrictEqual({
        first_name: 'Черновик',
      });
      expect(useMedicalNoteDrafts.getState().drafts).toStrictEqual({
        record: { text: 'Черновик', version: 1 },
      });
      expect(
        usePsychologistView.getState().appointmentFilters.searchQuery,
      ).toBe('Поиск');

      useAuth.setState({ user: { ...user, id: 'another-user' } });
      expect(useCabinetDrafts.getState().profile).toStrictEqual({});
      expect(useMedicalNoteDrafts.getState().drafts).toStrictEqual({});
      expect(
        usePsychologistView.getState().appointmentFilters.searchQuery,
      ).toBe('');
    } finally {
      useAuth.getState().resetSession();
      stopCabinetSession();
    }
  });
});
