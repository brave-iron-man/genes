import React, { Component } from "react";
import { sortableElement } from "react-sortable-hoc";
import { AutoComplete } from "antd";

class SortElement extends Component {
  render() {
    return (
      <div
        style={{
          zIndex: "1000"
        }}
      >
        {
          <div
            style={{
              width: "148px",
              height: "40px",
              lineHeight: "40px",
              background: "rgba(234,233,233,1)",
              textAlign: "center",
              cursor: "pointer",
              margin: "0 auto",
              marginBottom: "10px"
            }}
          >
            {this.props.item}
          </div>
        }
      </div>
    );
  }
}

export default sortableElement(SortElement);
