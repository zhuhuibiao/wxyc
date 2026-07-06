Component({
  properties: {
    // Error message text
    message: { type: String, value: '加载失败，请稍后重试' },
    // Show retry button
    showRetry: { type: Boolean, value: true },
    // Retry button text
    retryText: { type: String, value: '重新加载' },
    // Empty state mode
    empty: { type: Boolean, value: false },
    // Empty state icon
    emptyIcon: { type: String, value: '📭' },
    // Empty state text
    emptyText: { type: String, value: '暂无数据' }
  },
  methods: {
    onRetry() {
      this.triggerEvent('retry');
    }
  }
});