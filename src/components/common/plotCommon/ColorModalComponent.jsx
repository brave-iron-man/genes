import React, { Component } from "react";
import { Select, Icon, Modal } from "antd";
import { IconFontSymbol } from "../IconFontComponent";
import $ from "jquery";
import "../../../style/goEnrichmentPlot";

const { Option } = Select;

class ColorModalComponent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      modalVisible: false,
      column_color: [],
      category_color: [],
      color_name: "",
      pick_color: "#000000"
    };
    this.timeOut = null;
  }

  static getDerivedStateFromProps(props, state) {
    let column_color = state.column_color;
    if (props.color_name !== state.color_name || props.reset == true) {
      column_color = [];
      props.valueArr[props.color_name].forEach((item, index) => {
        let obj = {};
        obj["color"] = item;
        obj["selected"] = index == 0 ? true : false;
        column_color.push(obj);
      });
    }
    return {
      modalVisible: props.modalVisible,
      column_color: column_color,
      category_color: props.category_color,
      color_name: props.color_name
    };
  }

  componentDidUpdate() {
    if (this.props.modalVisible) {
      this.timeOut = setTimeout(() => {
        this.colorSelect(".modal-color", ".modal-color-colpick");
      }, 500);
    }
  }

  colorSelect = (val, el) => {
    $(val).colpick({
      layout: "rgbhex",
      color: this.state.pick_color,
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        const { category_color, column_color } = this.state;
        let pick_color = "#" + hex;
        category_color.forEach(item => {
          if (item.selected) {
            item.color = pick_color;
          }
        });
        column_color.forEach(item => {
          if (item.color == pick_color) {
            item.selected = true;
          } else {
            item.selected = false;
          }
        });
        this.setState({
          pick_color: pick_color,
          category_color: category_color,
          column_color: column_color
        });
        $(el).colpickHide();
      }
    });
  };

  formValueChange = value => {
    this.props.formValueChange(value, "color_name", "chartParam");
  };

  handleCancel = () => {
    let column_color = [];
    let category_color1 = [];

    this.state.category_color.forEach((item, index) => {
      let obj = {};
      obj.color = this.props.valueArr[this.props.color_name][index];
      obj.name = item.name;
      obj.selected = index == 0 ? true : false;
      category_color1.push(obj);
    });

    if (this.props.colorCycle) {
      this.props.colorOrigin.forEach((item, index) => {
        let obj = {};
        obj["color"] = item;
        obj["selected"] = index == 0 ? true : false;
        column_color.push(obj);
      });
    } else {
      this.props.valueArr[this.props.color_name].forEach((item, index) => {
        let obj = {};
        obj["color"] = item;
        obj["selected"] = index == 0 ? true : false;
        column_color.push(obj);
      });
    }

    this.setState({
      column_color: column_color,
      category_color: category_color1
    });
    this.props.handleCancel(category_color1);
    clearTimeout(this.timeOut);
  };

  handleOk = () => {
    this.props.handleOk(this.state.category_color);
  };
  selectColor = (name, color) => {
    let { category_color, column_color } = this.state;
    category_color.forEach(item => {
      if (item.name === name) {
        item.selected = true;
      } else {
        item.selected = false;
      }
    });
    column_color.forEach(item => {
      if (item.color == color) {
        item.selected = true;
      } else {
        item.selected = false;
      }
    });
    this.setState({
      category_color: category_color,
      column_color: column_color
    });
    clearTimeout(this.timeOut);
  };

  selectDetailColor = color => {
    let { category_color, column_color } = this.state;
    column_color.forEach(item => {
      if (item.color == color) {
        item.selected = true;
      } else {
        item.selected = false;
      }
    });
    category_color.forEach(item => {
      if (item.selected) {
        item.color = color;
      }
    });
    this.setState({
      category_color: category_color,
      column_color: column_color
    });
  };

  render() {
    const {
      modalVisible,
      column_color,
      color_name,
      category_color
    } = this.state;
    return (
      <Modal
        title="颜色编辑"
        visible={modalVisible}
        onOk={this.handleOk}
        onCancel={this.handleCancel}
        okText="确定"
        cancelText="取消"
        width="640px"
        className="modal-new-container"
      >
        <div className="modal-enrichment-container">
          <div className="left-container">
            <div className="title">数值类别</div>
            <div className="color-list">
              {category_color.map(item => {
                return (
                  <div
                    className="list-detail"
                    key={item.name}
                    style={{
                      cursor: "pointer",
                      background: item.selected ? "#E7E7E7" : "#ffffff"
                    }}
                    onClick={() => this.selectColor(item.name, item.color)}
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

          <div className="middle-container"></div>

          <div className="right-container">
            <div className="middle-select">
              <div className="title">配色方案</div>
              <Select
                value={color_name}
                className="chart-color-select new-right-element"
                onChange={value => this.formValueChange(value)}
              >
                {this.props.coloArr.map((item, index) => {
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
            </div>

            <div className="bottom-container">
              {column_color.map((item, index) => {
                return (
                  <div key={index}>
                    {!item.selected ? (
                      <div
                        className="list-details"
                        style={{ background: item.color }}
                        onClick={() => this.selectDetailColor(item.color)}
                      ></div>
                    ) : (
                      <div
                        className="list-details other-details"
                        style={{ border: `1px solid ${item.color}` }}
                      >
                        <div
                          className="outside-details"
                          style={{ background: item.color }}
                          onClick={() => this.selectDetailColor(item.color)}
                        >
                          <Icon type="check" />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="pick-color-container">
              <div
                className="color-type"
                style={{ background: this.state.pick_color }}
              ></div>
              <div className="color-text modal-color">自定义颜色</div>
            </div>
            <div className="colpick-move modal-color-colpick"></div>
          </div>
        </div>
      </Modal>
    );
  }
}

export default ColorModalComponent;
