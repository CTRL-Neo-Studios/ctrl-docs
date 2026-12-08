// Shared by the prose label styles below: Terminal Mono, small caps-style labels.
const label = 'font-display text-[11px] uppercase tracking-widest'

// Callouts are flat: no tint, body text in the normal colour, only the left rule and the icon carry the colour.
const callout = 'bg-transparent border-default text-default dark:text-default'

// Search matches: coloured text only, no highlight box.
const mark = '[&>mark]:bg-transparent [&>mark]:text-primary'

export default defineAppConfig({
  ui: {
    colors: {
      primary: 'crimson',
      secondary: 'signal',
      warning: 'signal',
      neutral: 'zinc',
    },
    contentSearch: {
      variants: {
        fullscreen: {
          false: {
            modal: 'sm:max-w-2xl sm:h-[30rem]',
          },
        },
      },
    },
    commandPalette: {
      slots: {
        label: `${label} font-normal text-dimmed`,
        item: 'before:rounded-none before:inset-0',
        itemLabelBase: mark,
        itemLabelSuffix: mark,
        itemDescription: mark,
      },
    },
    contentToc: {
      slots: {
        link: 'transition-colors',
      },
    },
    prose: {
      h2: {
        slots: {
          base: 'text-xl font-semibold tracking-tight mt-16 mb-5 pt-6 border-t border-default first:mt-0 first:pt-0 first:border-t-0',
          leading: 'top-7',
        },
      },
      h3: {
        slots: {
          base: 'text-base font-semibold mt-10 mb-3',
        },
      },
      h4: {
        slots: {
          base: 'text-sm font-semibold mt-8 mb-2',
        },
      },
      a: {
        base: 'border-primary/40 hover:border-primary',
      },
      ul: {
        base: 'list-[square] marker:text-dimmed',
      },
      ol: {
        base: 'marker:font-display marker:text-dimmed',
      },
      hr: {
        base: 'my-14',
      },
      pre: {
        slots: {
          header: 'bg-elevated/40 py-2',
          filename: `${label} text-muted`,
        },
      },
      codeGroup: {
        slots: {
          list: 'p-0 gap-0 bg-elevated/40',
          indicator: 'inset-y-auto bottom-0 h-px bg-primary shadow-none',
          trigger: `${label} px-4 py-2.5 hover:bg-transparent text-muted`,
        },
      },
      callout: {
        slots: {
          base: 'border-s-2',
        },
        variants: {
          color: {
            primary: { base: `${callout} border-s-primary` },
            secondary: { base: `${callout} border-s-secondary` },
            success: { base: `${callout} border-s-success` },
            info: { base: `${callout} border-s-info` },
            warning: { base: `${callout} border-s-warning` },
            error: { base: `${callout} border-s-error` },
            neutral: { base: `${callout} border-s-inverted` },
          },
        },
      },
      field: {
        slots: {
          name: 'text-highlighted',
          type: 'bg-transparent px-0 text-muted',
          required: `${label} bg-transparent px-0 text-primary`,
        },
      },
      th: {
        base: `${label} font-normal text-muted bg-elevated/40`,
      },
    },
  },
})
