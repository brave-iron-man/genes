import React, { Component } from "react";
import { Checkbox } from "antd";
import { sortableElement } from "react-sortable-hoc";

class SortElementChecked extends Component {
  render() {
    return (
      <div
        style={{
          zIndex: "1000",
          cursor: "pointer"
        }}
      >
        {
          <div style={{ marginBottom: "5px" }}>
            <Checkbox
              onChange={e =>
                this.props.checkElementChange(e, this.props.item.name)
              }
              checked={this.props.item.checked}
            >
              {this.props.item.name}
            </Checkbox>
          </div>
        }
      </div>
    );
  }
}

export default sortableElement(SortElementChecked);
