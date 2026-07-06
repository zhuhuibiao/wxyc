Component({
  properties: {
    // Card skeleton: shows card-shaped placeholders
    type: { type: String, value: 'card' },
    // Number of skeleton rows
    count: { type: Number, value: 3 },
    // Whether to show avatar circle
    avatar: { type: Boolean, value: false },
    // Whether to show bars (for charts)
    bars: { type: Boolean, value: false }
  }
});