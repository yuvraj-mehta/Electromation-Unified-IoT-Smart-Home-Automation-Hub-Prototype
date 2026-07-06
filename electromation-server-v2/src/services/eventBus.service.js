import { EventEmitter } from 'events';

class SystemEventBus extends EventEmitter {
  constructor() {
    super();
    // Predefine known event types for consistency across the architecture
    this.events = {
      AUTOMATION_FIRED: 'automation:fired',
      AUTOMATION_FAILED: 'automation:failed'
    };
  }
}

export const eventBus = new SystemEventBus();
