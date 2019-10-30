import React, { Component } from "react";

class AdjustmentContainer extends Component {
  render() {
    return (
      <div
        className={`chart-adjust chart-tab-right${
          this.props.tab === 1 ? " show" : " hide"
        }`}
      >
        {this.props.children}
      </div>
    );
  }
}

class ItemListContainer extends Component {
  render() {
    return (
      <li className={`chart-content${this.props.tips ? " show" : " hide"}`}>
        {this.props.children}
      </li>
    );
  }
}

export { AdjustmentContainer, ItemListContainer };
