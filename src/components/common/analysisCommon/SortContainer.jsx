import React, { Component } from "react";
import SortElement from "./SortElement";
import { SortableContainer } from "react-sortable-hoc";
class SortContainer extends Component {
  constructor() {
    super();
  }
  render() {
    return (
      <div style={{ textAlign: "center" }}>
        {this.props.arr.map((item, index) => (
          <SortElement
            key={item}
            item={item}
            index={index}
            onSortEnd={this.onSortEnd}
          />
        ))}
      </div>
    );
  }
}

export default SortableContainer(SortContainer);
