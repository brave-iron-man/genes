import React, { Component } from "react";
import { Select, Icon, Modal, Checkbox, Button } from "antd";
import $ from "jquery";

import {
  discreteColorsArr,
  discreteColorsCollection
} from "./../../common/plotCommon/PlotComponent";
import { IconFont, IconFontSymbol } from "../IconFontComponent";
import "../../../style/goEnrichmentPlot";

const { Option } = Select;
const columnColorFn = (colorValueObj, color_name) => {
  let scheme_color = [];
  colorValueObj[color_name].forEach((item, index) => {
    scheme_color.push({
      color: item,
      selected: index == 0 ? true : false
    });
  });
  return scheme_color;
};

class ColorModalOtherComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      checked: false,
      color_name: "",
      scheme_color: [],
      colorValueObj: {},
      colorIconArr: [],
      categoryColor: [],
      modalVisible: false,
      pick_color: "#000000",

      switch: true
    };
  }

  static getDerivedStateFromProps(props, state) {
    let { color_name, modalVisible, category_color } = props;
    if (modalVisible && color_name && state.switch) {
      let scheme_color = state.scheme_color;
      let colorValueObj = props.colorValueObj
        ? props.colorValueObj
        : discreteColorsCollection;

      let colorIconArr = props.colorIconArr
        ? props.colorIconArr
        : discreteColorsArr;
      let selectedIndex = category_color.findIndex(
        item => item.selected === true
      );
      if (color_name !== state.color_name) {
        scheme_color = [];
        scheme_color = columnColorFn(colorValueObj, color_name);
      } else {
        scheme_color = state.scheme_color;
        scheme_color.forEach(item => {
          item.selected = item.color === category_color[selectedIndex].color;
        });
      }
      return {
        color_name,
        colorIconArr,
        scheme_color,
        switch: false,
        modalVisible,
        colorValueObj,
        pick_color: category_color[selectedIndex].color,
        categoryColor: JSON.parse(JSON.stringify(category_color))
      };
    }
    return {
      modalVisible
    };
  }
  componentDidMount() {}

  componentDidUpdate() {
    if (this.props.modalVisible) {
      this.colorSelect();
    }
  }

  // 选择配色方案
  selectChange = value => {
    let scheme_color = [];
    let { checked, colorValueObj, categoryColor } = this.state;
    categoryColor.forEach((item, index) => {
      item.selected = !index;
      item.color = checked
        ? colorValueObj[value][0]
        : colorValueObj[value][index % colorValueObj[value].length];
    });

    colorValueObj[value].forEach((item, index) => {
      scheme_color.push({
        selected: !index,
        color: item
      });
    });

    this.setState({
      scheme_color,
      categoryColor,
      color_name: value,
      pick_color: scheme_color[0].color
    });
  };

  // 切换数值类别
  selectCategoryColor = (name, color) => {
    let pick_color = "";
    let { categoryColor, scheme_color } = this.state;
    categoryColor.forEach(item => {
      if (item.name == name) {
        pick_color = item.color;
      }
      item.selected = item.name == name ? true : false;
    });
    scheme_color.forEach(item => {
      item.selected = item.color == color ? true : false;
    });
    this.setState({
      pick_color,
      scheme_color,
      categoryColor
    });
  };

  // 选择颜色
  selectSchemeColor = color => {
    let { checked, categoryColor, scheme_color } = this.state;
    scheme_color.forEach(item => {
      item.selected = item.color == color ? true : false;
    });
    categoryColor.forEach(item => {
      if (checked) {
        item.color = color;
      } else {
        if (item.selected) {
          item.color = color;
        }
      }
    });
    this.setState({
      scheme_color,
      categoryColor,
      pick_color: color
    });
  };

  colorSelect = () => {
    $(".meddle-select-pickcolor").colpick({
      layout: "rgbhex",
      color: this.state.pick_color,
      onBeforeShow: () => {
        $(".meddle-select-pickcolor").colpickSetColor(
          this.state.pick_color,
          true
        );
      },
      onSubmit: (...args) => {
        const { checked, categoryColor, scheme_color } = this.state;
        let pick_color = "#" + args[1];
        categoryColor.forEach(item => {
          if (checked) {
            item.color = pick_color;
          } else {
            if (item.selected) {
              item.color = pick_color;
            }
          }
        });
        scheme_color.forEach(item => {
          item.selected = item.color == pick_color ? true : false;
        });
        this.setState({
          pick_color,
          scheme_color,
          categoryColor
        });
        $(".meddle-select-pickcolor").colpickHide();
      }
    });
  };

  checkboxChange = e => {
    let { color_name, pick_color, scheme_color, categoryColor, colorValueObj } =
      this.state;
    if (e.target.checked) {
      categoryColor.forEach(item => {
        item.color = pick_color;
      });
    } else {
      categoryColor.forEach((item, index) => {
        item.selected = !index;
        item.color =
          colorValueObj[color_name][index % colorValueObj[color_name].length];
      });
      scheme_color.forEach((item, index) => {
        item.selected = !index;
      });
    }
    this.setState({
      categoryColor,
      checked: e.target.checked
    });
  };

  // 颜色反转
  colorReverse = () => {
    let { checked, categoryColor, scheme_color } = this.state;
    if (checked) return;
    let categoryColorArr = JSON.parse(JSON.stringify(categoryColor));
    categoryColor.forEach((item, index) => {
      item.color = categoryColorArr[categoryColorArr.length - 1 - index].color;
    });
    let selectedIndex = categoryColor.findIndex(item => item.selected === true);
    scheme_color.forEach(item => {
      item.selected =
        item.color === categoryColor[selectedIndex].color ? true : false;
    });
    this.setState({
      scheme_color,
      categoryColor,
      pick_color: categoryColor[selectedIndex].color
    });
  };

  // 关闭、确定
  handleCancelOk = type => {
    let { color_name, categoryColor } = this.state;
    this.setState({
      switch: true
    });
    this.props.selectColorCallback(type, categoryColor, color_name);
  };

  render() {
    const {
      checked,
      pick_color,
      color_name,
      modalVisible,
      scheme_color,
      colorIconArr,
      categoryColor
    } = this.state;
    return (
      <Modal
        okText="确定"
        width="640px"
        footer={null}
        title="颜色编辑"
        cancelText="取消"
        visible={modalVisible}
        forceRender={true}
        className="modal-new-container"
        onCancel={() => this.handleCancelOk("cancel")}
      >
        <div className="modal-content">
          <div className="modal-content-block">
            <div className="left-container">
              <div className="title">数值类别</div>
              <div className="color-list">
                {categoryColor.map(item => {
                  return (
                    <div
                      className="list-detail"
                      key={item.name}
                      style={{
                        cursor: "pointer",
                        background: item.selected ? "#E7E7E7" : "#ffffff"
                      }}
                      onClick={() =>
                        this.selectCategoryColor(item.name, item.color)
                      }
                    >
                      <span
                        className="first-span"
                        style={{ background: item.color, fontWeight: "bold" }}
                      ></span>
                      <span
                        className="second-span"
                        style={{ color: item.selected ? "#53A9FF" : "#000000" }}
                      >
                        {item.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div
              className="right-container"
              style={{
                marginLeft: 20,
                borderLeft: "1px solid #cccccc"
              }}
            >
              <div className="middle-title">配色方案</div>
              <div className="middle-select" style={{ paddingLeft: 30 }}>
                <Select
                  value={color_name}
                  onChange={this.selectChange}
                  className="chart-color-select new-right-element"
                >
                  {colorIconArr.map((item, index) => {
                    return (
                      <Option key={index} value={item.value}>
                        <div className="select-icon-column">
                          <IconFontSymbol icon={item.icon} />
                          <span> {item.name}</span>
                        </div>
                      </Option>
                    );
                  })}
                </Select>
                <div className="meddle-select-pick meddle-select-pickcolor">
                  <div
                    className="ms-pick-color"
                    style={{ background: pick_color }}
                  ></div>
                  <div className="ms-pick-txt ">自定义颜色</div>
                </div>
              </div>

              <div
                className="bottom-container"
                style={{
                  width: 360,
                  height: 270,
                  paddingLeft: 30,
                  boxShadow: "0px -8px 8px -5px rgb(63 71 82 / 20%) inset"
                }}
              >
                {scheme_color.map((item, index) => {
                  return (
                    <div key={index} className="list-container">
                      {!item.selected ? (
                        <div
                          className="list-details"
                          style={{ background: item.color }}
                          onClick={() => this.selectSchemeColor(item.color)}
                        ></div>
                      ) : (
                        <div
                          className="list-details other-details"
                          style={{ border: `1px solid ${item.color}` }}
                        >
                          <div
                            className="outside-details"
                            style={{ background: item.color }}
                            onClick={() => this.selectSchemeColor(item.color)}
                          >
                            <Icon type="check" />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="apply-all-color">
                <Checkbox checked={checked} onChange={this.checkboxChange}>
                  应用所有
                </Checkbox>
              </div>
            </div>
          </div>
          <div className="me-container-footer">
            <div className="mec-footer-block" onClick={this.colorReverse}>
              <IconFont icon="icon-paixu" />
              <span className="mecf-block-txt">颜色反转</span>
            </div>
            <div className="mec-footer-btn">
              <Button
                className="mecf-btn-cancel"
                onClick={() => this.handleCancelOk("cancel")}
              >
                取消
              </Button>

              <Button
                type="primary"
                className="mecf-btn-confirm"
                onClick={() => this.handleCancelOk("ok")}
              >
                确定
              </Button>
            </div>
          </div>
        </div>
      </Modal>
    );
  }
}

export default ColorModalOtherComponent;
