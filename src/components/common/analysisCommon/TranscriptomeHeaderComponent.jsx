import React from "react";
import "../../../style/headerComponent";

class TranscriptomeHeaderComponent extends React.Component {
  render() {
    return (
      <div className="process-header">
        <span className="first-title">{this.props.firstTitle}</span>
        {this.props.secondTitle && <span> / {this.props.secondTitle}</span>}

        <div
          className="presentation-button"
          style={{ display: "flex", alignItems: "center", top: 8 }}
        ></div>
      </div>
    );
  }
}

export default TranscriptomeHeaderComponent;
