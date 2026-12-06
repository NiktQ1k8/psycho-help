const compareNames = new Intl.Collator('en-US').compare;

function attributeName({ name }) {
  if (name.type === 'JSXNamespacedName') {
    return `${name.namespace.name}:${name.name.name}`;
  }
  return name.name;
}

function attributeGroup(name) {
  if (name === 'className') return 0;
  return /^on[A-Z]/.test(name) ? 2 : 1;
}

export default {
  meta: { name: 'local' },
  rules: {
    'sort-jsx-props': {
      meta: {
        fixable: 'code',
        messages: {
          order:
            'Put className first, other props next, and event handlers last. Sort each group alphabetically.',
        },
      },
      create(context) {
        const { sourceCode } = context;
        const disabledLines = [];
        for (const { value, loc } of sourceCode.getAllComments()) {
          const directive =
            /^\s*(?:oxlint|eslint)-disable-(line|next-line)\b/u.exec(value);
          if (directive) {
            disabledLines.push(
              loc.end.line + (directive[1] === 'next-line' ? 1 : 0),
            );
          }
        }
        let edits = [];

        function checkGroup(attributes) {
          if (attributes.length < 2) return;

          const sorted = attributes
            .map((attribute) => {
              const name = attributeName(attribute);
              return {
                attribute,
                group: attributeGroup(name),
                name: name.toLowerCase(),
              };
            })
            .sort((a, b) => a.group - b.group || compareNames(a.name, b.name));
          const firstChange = sorted.findIndex(
            ({ attribute }, index) => attribute !== attributes[index],
          );
          if (firstChange === -1) return;

          const start = attributes[0].range[0];
          const end = attributes.at(-1).range[1];
          const nestedEdits = [];
          // Fold nested JSX fixes into the moved props so their edits don't overlap.
          edits = edits.filter((edit) => {
            if (edit.start < start || edit.end > end) return true;
            nestedEdits.push(edit);
            return false;
          });
          nestedEdits.sort((a, b) => b.start - a.start);

          const text = sorted
            .map(({ attribute }, index) => {
              const [propStart, propEnd] = attribute.range;
              let prop = sourceCode.getText(attribute);
              for (const edit of nestedEdits) {
                if (edit.start >= propStart && edit.end <= propEnd) {
                  prop =
                    prop.slice(0, edit.start - propStart) +
                    edit.text +
                    prop.slice(edit.end - propStart);
                }
              }
              if (index === 0) return prop;

              const gap = sourceCode.text.slice(
                attributes[index - 1].range[1],
                attributes[index].range[0],
              );
              return (gap || ' ') + prop;
            })
            .join('');
          const separator = /[^\s/>]/u.test(sourceCode.text[end]) ? ' ' : '';
          edits.push({
            node: attributes[firstChange].name,
            start,
            end,
            text: text + separator,
          });
        }

        return {
          'JSXOpeningElement:exit'({ attributes }) {
            let group = [];
            for (const attribute of attributes) {
              // Keep spreads, attached comments, and lint directives in place.
              if (
                attribute.type === 'JSXSpreadAttribute' ||
                disabledLines.some(
                  (line) =>
                    line >= attribute.loc.start.line &&
                    line <= attribute.loc.end.line,
                ) ||
                sourceCode.getCommentsBefore(attribute).length > 0 ||
                sourceCode.getCommentsAfter(attribute).length > 0 ||
                sourceCode
                  .getCommentsInside(attribute)
                  .some(({ value }) =>
                    /^\s*(?:oxlint|eslint)-(?:disable|enable)\b/u.test(value),
                  )
              ) {
                checkGroup(group);
                group = [];
              } else {
                group.push(attribute);
              }
            }
            checkGroup(group);
          },
          'Program:exit'() {
            for (const { node, start, end, text } of edits) {
              context.report({
                node,
                messageId: 'order',
                fix: (fixer) => fixer.replaceTextRange([start, end], text),
              });
            }
          },
        };
      },
    },
  },
};
