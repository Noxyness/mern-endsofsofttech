const mongoose = require('mongoose')

const appointmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  contact: { 
    type: String, 
    required: true,
    validate: {
      validator: v => /^\d{10,11}$/.test(v),
      message: props => `${props.value} is not a valid contact number`
    }
  },
  date: { 
  type: Date, 
  required: true,
  validate: {
    validator: v => {
      const today = new Date();
      const minDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2); // +2 days, midnight
      const picked = new Date(v.getFullYear(), v.getMonth(), v.getDate()); // ignore time
      return picked >= minDate;
    },
    message: 'Date must be at least 2 days from now'
  
}
  },
  time: { type: String, required: true },
  status: {
    type: String,
    enum: ['Pending', 'Completed', 'Cancelled'],
    default: 'Pending'
  }
}, { timestamps: true })

module.exports = mongoose.model('Appointment', appointmentSchema)