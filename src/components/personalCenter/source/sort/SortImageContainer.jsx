import React, { Component } from "react";
import SortImageElement from "./SortImageElement";
import { SortableContainer } from "react-sortable-hoc";
class SortImageContainer extends Component {
  render() {
    return (
      <div style={{ textAlign: "center", display: "flex" }}>
        {this.props.arr.map((item, index) => (
          <SortImageElement
            key={item.id}
            item={item.banner_link}
            index={index}
            image_id={item.id}
            onSortEnd={this.onSortEnd}
            editClick={this.props.editClick}
            deleteClick={this.props.deleteClick}
          />
        ))}
      </div>
    );
  }
}

export default SortableContainer(SortImageContainer);
