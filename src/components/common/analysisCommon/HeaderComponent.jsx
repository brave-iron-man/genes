import React from "react";
import "../../../style/headerComponent";
function HeaderComponent(props) {
  return (
    <div className="process-header">
      <span>{props.firstTitle}</span>
      {props.secondTitle && <span> / {props.secondTitle}</span>}
    </div>
  );
}

export default HeaderComponent;
