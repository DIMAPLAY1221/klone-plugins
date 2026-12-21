module.exports = {
  onEnable(api) {
    if (api.storage.get('notifyOnStart', true)) {
      const msg = api.storage.get('greeting') || api.t('greeting', 'Плагин «Пример» активен!');
      api.notify(msg, 'success');
    }
  },
  onDisable() {}
};
