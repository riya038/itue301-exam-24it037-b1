const EventEmitter = require('events');

class AppointmentEvents extends EventEmitter {}

// one shared instance for the whole app
module.exports = new AppointmentEvents();
