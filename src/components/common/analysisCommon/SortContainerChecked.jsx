import React, { Component } from "react";
import SortElementChecked from "./SortElementChecked";
import { SortableContainer } from "react-sortable-hoc";
class SortContainerChecked extends Component {
  constructor() {
    super();
  }
  render() {
    return (
      <div>
        {this.props.arr.map((item, index) => (
          <SortElementChecked
            key={index}
            item={item}
            index={index}
            onSortEnd={this.onSortEnd}
            checkElementChange={this.props.checkElementChange}
          />
        ))}
      </div>
    );
  }
}

export default SortableContainer(SortContainerChecked);
