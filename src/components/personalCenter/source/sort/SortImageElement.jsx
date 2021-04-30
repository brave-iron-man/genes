import React, { Component } from "react";
import { sortableElement } from "react-sortable-hoc";
import { IconFontSymbol } from "../../../common/IconFontComponent";

class SortImageElement extends Component {
  render() {
    return (
      <div className="material-img-details-sort">
        <img src={this.props.item} />
        <div className="fade-content">
          <div className="fade-mark"></div>
          <div
            className="edit-image"
            onClick={() => this.props.editClick(this.props.image_id)}
          >
            <IconFontSymbol
              style={{ height: "12px", width: "12px", marginRight: "5px" }}
              icon="icon-edit"
            />
            编辑图片
          </div>
          <div
            className="delete-image"
            onClick={() => this.props.deleteClick(this.props.image_id)}
          >
            <IconFontSymbol
              style={{ height: "12px", width: "12px" }}
              icon="icon-delete"
            />
          </div>
        </div>
      </div>
    );
  }
}

export default sortableElement(SortImageElement);
