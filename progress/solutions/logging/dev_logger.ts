
class DevLogger {
  enabled = true;

  modules = {
    ENGINE: true,
    QUEUE: true,
    NOTIFICATIONS: true,
    BINARY: true,
    GOVERNER: true,
    DISPATCH: true,
  };

  setEnabled(state: boolean) { this.enabled = state; }

  setModule(mod: string, state: boolean) {
    if (mod in this.modules) this.modules[mod] = state;
  }

  setModules(config: any) { Object.assign(this.modules, config); }

  onlyModules(...allowed: any) {
    Object.keys(this.modules).forEach((k) => {
      this.modules[k] = allowed.includes(k);
    });
  }

  log = (...args: any) => {
    if (!this.enabled) return;
    const last = args[args.length - 1];
    if (typeof last === 'string' && last in this.modules) {
      if (!this.modules[last]) return;
      console.log(`[${last.toUpperCase()}]`, ...args.slice(0, -1));
      return;
    }
    console.log(...args);
  };
}

const logger = new DevLogger();
const DEV_LOG = (...args: any) => logger.log(...args);
DEV_LOG.logger = logger;

export default DEV_LOG;
export { logger };
