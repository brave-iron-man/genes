import React, { Component } from "react";
class UpdateComponent extends Component {
  updateImg = () => {
    this.props.updateImg();
  };
  render() {
    return (
      <div className="chart-update">
        <div
          onClick={this.updateImg}
          className={`chart-update-btn${
            this.props.updateState
              ? this.props.updateState === 1
                ? " show linear-gradient-btn"
                : " show linear-gradient-btn-hover"
              : " hide"
          }`}
        >
          {this.props.updateTxt}
        </div>
      </div>
    );
  }
}
export default UpdateComponent;
