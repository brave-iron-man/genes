import React, { Component } from "react";
import { Popover } from "antd";
import { IconFontSymbol } from "../IconFontComponent";

const fontSize = { fontSize: "35px" };
const flowerplot_vennComponent = require("../../../image/flowerplot_vennComponent.png");
const g_flowerplot_vennComponent = require("../../../image/g_flowerplot_vennComponent.png");
const venn_vennComponent = require("../../../image/venn_vennComponent.png");
const g_venn_vennComponent = require("../../../image/g_venn_vennComponent.png");
const histogram_vennComponent = require("../../../image/histogram_vennComponent.png");
const g_histogram_vennComponent = require("../../../image/g_histogram_vennComponent.png");

class SelectedIcon extends Component {
  selectClick = index => {
    this.props.selectClick(index);
  };

  render() {
    const { selected, iconSelectedArr, isImageContainer } = this.props;
    return (
      <div
        className="image-container1"
        style={
          this.props.isCorrelation
            ? { display: "flex", flexWrap: "wrap", marginLeft: "30px" }
            : { display: "flex" }
        }
      >
        {iconSelectedArr.map((item, index) => {
          return (
            <Popover
              content={
                <div>
                  <p>{item.name}</p>
                </div>
              }
              key={index}
              placement="bottom"
              overlayClassName="selectedIcon-popover"
            >
              <div
                className="image-details"
                onClick={() => this.selectClick(index)}
                key={index}
                style={
                  this.props.isCorrelation
                    ? {
                        marginRight: "20px",
                        cursor: "pointer",
                        marginBottom: "20px"
                      }
                    : {
                        marginRight: "20px",
                        cursor: "pointer"
                      }
                }
              >
                {selected[index] ? (
                  isImageContainer ? (
                    <img
                      src={
                        item.iconActive === "icon-report-venn"
                          ? venn_vennComponent
                          : item.iconActive === "icon-vertical-barplot"
                          ? histogram_vennComponent
                          : item.iconActive === "icon-color-flowerplot"
                          ? flowerplot_vennComponent
                          : null
                      }
                      style={{ width: "35px", height: "35px" }}
                    />
                  ) : (
                    <IconFontSymbol
                      icon={item.iconActive}
                      style={
                        item.disabled
                          ? { ...fontSize, cursor: "not-allowed" }
                          : fontSize
                      }
                    />
                  )
                ) : isImageContainer ? (
                  <img
                    src={
                      item.icon === "icon-g-report-venn"
                        ? g_venn_vennComponent
                        : item.icon === "icon-g-barplot"
                        ? g_histogram_vennComponent
                        : item.icon === "icon-g-flowerplot"
                        ? g_flowerplot_vennComponent
                        : null
                    }
                    style={{ width: "35px", height: "35px" }}
                  />
                ) : (
                  <IconFontSymbol
                    icon={item.icon}
                    style={
                      item.disabled
                        ? { ...fontSize, cursor: "not-allowed" }
                        : fontSize
                    }
                  />
                )}
              </div>
            </Popover>
          );
        })}
      </div>
    );
  }
}

export default SelectedIcon;
