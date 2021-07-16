import React, { Component } from "react";
import SortImageElement from "./SortImageElement";
import { SortableContainer } from "react-sortable-hoc";
class SortImageContainer extends Component {
  addClick = () => {
    this.props.addClick();
  };

  render() {
    return (
      <div
        style={{
          textAlign: "center",
          display: "flex",
          flexWrap: "wrap",
          width: "100%"
        }}
      >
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
        <div className="add-image" onClick={this.addClick}>
          添加图片
        </div>
      </div>
    );
  }
}

export default SortableContainer(SortImageContainer);
