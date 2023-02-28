import React, { Component } from "react";
import SortImageElement from "./SortImageElement";
import { SortableContainer } from "react-sortable-hoc";
class SortImageContainer extends Component {
  render() {
    return (
      <ul
        style={{
          display: "flex",
          flexWrap: "wrap"
        }}
      >
        <li className="add-image" onClick={() => this.props.addClick()}>
          添加图片
        </li>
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
      </ul>
    );
  }
}

export default SortableContainer(SortImageContainer);
