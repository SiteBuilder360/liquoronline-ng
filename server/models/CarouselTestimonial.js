const mongoose = require('mongoose');

const carouselTestimonialSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  backgroundImage: {
    type: String,
    required: true
  },
  bottleImage: {
    type: String,
    required: true
  },
  transitionEffect: {
    type: String,
    enum: ['slide-left', 'slide-right', 'slide-up', 'slide-down', 'fade'],
    default: 'fade'
  },
  order: {
    type: Number,
    default: 0
  },
  active: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

const CarouselTestimonial = mongoose.model('CarouselTestimonial', carouselTestimonialSchema);

module.exports = CarouselTestimonial; 