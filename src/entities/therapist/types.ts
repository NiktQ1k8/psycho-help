export type TTherapist = {
  id: string;
  experience: string;
  qualification: string;
  consult_areas: string;
  description: string;
  office: string;
  education: string;
  short_description: string;
  first_name: string;
  photo: string | null;
  middle_name: string | null;
  last_name: string;
  phone_number: string;
};

export type TTherapistProfileUpdate = Partial<
  Pick<
    TTherapist,
    | 'experience'
    | 'qualification'
    | 'consult_areas'
    | 'description'
    | 'office'
    | 'education'
    | 'short_description'
  >
>;

export type TTherapistListParams = {
  skip?: number;
  take?: number;
};

export type TTherapistScheduleParams = {
  date?: string;
  duration?: 60 | 90;
};

export type TTherapistScheduleSlot = {
  datetime: string;
  duration: number;
  format: string;
  address: string | null;
  price: number;
};

export type TTherapistSchedule = {
  available_slots: TTherapistScheduleSlot[];
};

export type TTherapistStatusRequest = {
  status: 'vacation' | 'sick';
  start_date: string;
  end_date: string;
};

export type TTherapistStatus = TTherapistStatusRequest & {
  id: string;
  pid: string;
};
