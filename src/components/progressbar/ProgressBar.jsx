import React from 'react'

const ProgressBar = ({ progressWidth }) => {
  if (!progressWidth) return null;

  return (

    <div
      className="h-0.5 bg-primary-600 transition-all duration-300 ease-in-out"
      style={{ width: `${progressWidth}%` }}
    ></div>

  )
}

export default ProgressBar
