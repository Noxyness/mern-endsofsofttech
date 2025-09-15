const express = require('express')
const router = express.Router()
const Appointment = require('../models/appointment')

// CREATE
router.post('/', async (req, res) => {
  try {
    const { name, contact, date, time, status } = req.body

    
    if (!name || !contact || !date || !time) {
      return res.status(400).json({ message: 'All fields required' })
    }

    
    if (!/^\d{10,11}$/.test(contact)) {
      return res.status(400).json({ message: 'Invalid contact number' })
    }

    
    const chosenDate = new Date(date)
    const minDate = new Date()
    minDate.setDate(minDate.getDate() + 2)
    if (chosenDate < minDate) {
      return res.status(400).json({ message: 'Date must be at least 2 days from now' })
    }

    
    const newAppt = await Appointment.create({ 
      name, 
      contact, 
      date, 
      time, 
      status: status || 'pending' 
    })

    res.status(201).json(newAppt)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// READ 
router.get('/', async (req, res) => {
  try {
    const appts = await Appointment.find()
    res.json(appts)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// UPDATE
router.put('/:id', async (req, res) => {
  try {
    const updated = await Appointment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    if (!updated) return res.status(404).json({ message: 'Appointment not found' })
    res.json(updated)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// DELETE
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Appointment.findByIdAndDelete(req.params.id)
    if (!deleted) return res.status(404).json({ message: 'Appointment not found' })
    res.json({ message: 'Deleted successfully' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

module.exports = router
