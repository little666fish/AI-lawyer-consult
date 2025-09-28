import React, { useEffect } from 'react'
import { useDidShow, useDidHide } from '@tarojs/taro'
import { configure } from 'mobx'
import { themeManager } from './utils'
// 全局样式
import './app.less'

// Configure MobX
configure({
  enforceActions: 'never',
  computedRequiresReaction: false,
  reactionRequiresObservable: false,
  observableRequiresReaction: false,
  disableErrorBoundaries: true
})

function App(props) {
  // 可以使用所有的 React Hooks
  useEffect(() => {
    // Initialize theme system - theme manager auto-initializes
  }, [])

  // 对应 onShow
  useDidShow(() => {
    // App shown
  })

  // 对应 onHide
  useDidHide(() => {})

  return props.children
}

export default App
