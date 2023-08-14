import React from "react";
import "../../utils/iconFont/iconfont.css";
import "../../utils/iconFont/iconfont.js";

const IconFontSymbol = ({ icon, style, onClick, iconClass }) => {
  return (
    <svg
      className={`iconFont-svg ${iconClass}`}
      style={style}
      aria-hidden="true"
      onClick={onClick}
    >
      <use xlinkHref={`#${icon}`} />
    </svg>
  );
};
const IconFont = ({ icon, style, iconClass }) => {
  return (
    <i style={style} className={`iconfont ${icon} ${iconClass || ""}`}></i>
  );
};

export { IconFontSymbol, IconFont };
