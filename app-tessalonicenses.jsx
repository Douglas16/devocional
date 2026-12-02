window.LECTIO_STUDY = {
  storageKey: 'lectio-tessalonicenses-v1',
  hasCartaMode: true,
  hasTeologicoMode: true,
  days: () => window.LectioMode.resolveDays(window.TESSALONICENSES, window.TESSALONICENSES_CARTA, window.LectioMode.get(), window.TESSALONICENSES_TEOLOGICO),
  subtitle: '1 e 2 Tessalonicenses · 13 dias · NVI',
  journeyTitle: 'Treze dias com os Tessalonicenses',
  journeySub: 'As cartas mais antigas de Paulo — fé sob pressão, esperança diante da morte, trabalho e vida serena. Tradução NVI.',
  sectionFor: (d) => d.verse.ref.startsWith('2') ? '2 Ts' : '1 Ts',
  accentFor: (d) => d.verse.ref.startsWith('2')
};
