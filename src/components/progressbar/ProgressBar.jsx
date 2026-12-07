import React from 'react'

const ProgressBar = ({ progressWidth }) => {
  // Nothing at the top of the page: an empty bar used to leave a dark tick and a gap under the header
  if (!progressWidth) return null;

  return (

    <div
      className="rounded-r-full h-[3px] bg-primary-600 transition-all ease-in-out duration-300"
      style={{ width: `${progressWidth}%` }}
    ></div>

  )
}

export default ProgressBar
