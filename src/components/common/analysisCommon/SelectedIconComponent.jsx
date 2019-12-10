import React, { Component } from "react";
import { Popover } from "antd";
import { IconFontSymbol } from "../IconFontComponent";

const fontSize = { fontSize: "35px" };
// const content = (
//   <div>
//     <p>Content</p>
//   </div>
// );

class SelectedIcon extends Component {
  selectClick = index => {
    this.props.selectClick(index);
  };

  render() {
    const { selected, iconSelectedArr } = this.props;
    return (
      <div className="image-container1">
        {iconSelectedArr.map((item, index) => {
          return (
            // <Popover
            //   content={content}
            //   key={index}
            //   placement="bottom"
            //   trigger="click"
            //   overlayClassName="selectedIcon-popover"
            // >
            <div
              className="image-details"
              onClick={() => this.selectClick(index)}
              key={index}
            >
              {selected[index] ? (
                <IconFontSymbol icon={item.iconActive} style={fontSize} />
              ) : (
                <IconFontSymbol icon={item.icon} style={fontSize} />
              )}
            </div>
            // </Popover>
          );
        })}
      </div>
    );
  }
}

export default SelectedIcon;
