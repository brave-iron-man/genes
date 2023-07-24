import React, { Component } from "react";
import { Select, Icon, Modal, Checkbox } from "antd";
import { IconFontSymbol, IconFont } from "../IconFontComponent";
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
      pick_color: "#000000",
      reLoad: false,
      checkAll: false,
    };
    this.timeOut = null;
  }

  static getDerivedStateFromProps(props, state) {
    let column_color = state.column_color;
    let selected_color = state.pick_color;
    let category_color1 = [];
    if (props.reset == true || state.reLoad == true) {
      column_color = [];
      if (state.reLoad) {
        props.category_color.forEach((item, index) => {
          let obj = {};
          obj.name = item.name;
          obj.color = props.valueArr[state.color_name][index];
          obj.selected = index == 0 ? true : false;
          category_color1.push(obj);
        });
        props.valueArr[state.color_name].forEach((item, index) => {
          let obj = {};
          obj["color"] = item;
          obj["selected"] = index == 0 ? true : false;
          column_color.push(obj);
        });
        category_color1.forEach((item) => {
          if (item.selected) {
            selected_color = item.color;
          }
        });
        if (state.checkAll) {
          category_color1.forEach((item) => {
            item.color = category_color1[0].color;
          });
        }
      } else {
        props.valueArr[props.color_name].forEach((item, index) => {
          let obj = {};
          obj["color"] = item;
          obj["selected"] = index == 0 ? true : false;
          column_color.push(obj);
        });
        props.category_color.forEach((item) => {
          if (item.selected) {
            selected_color = item.color;
          }
        });
      }
      return {
        modalVisible: props.modalVisible,
        column_color: column_color,
        category_color: state.reLoad ? category_color1 : props.category_color,
        color_name: state.reLoad ? state.color_name : props.color_name,
        pick_color: selected_color,
        checkAll: props.old_obj.checkAll,
      };
    } else {
      return {
        modalVisible: props.modalVisible,
      };
    }
  }

  componentDidUpdate() {
    if (this.props.modalVisible) {
      setTimeout(() => {
        this.colorSelect();
      }, 500);
    }
  }

  colorReverse = () => {
    let { category_color, column_color, pick_color } = this.state;

    let category_color1 = [],
      column_color1 = [];
    category_color.forEach((item) => {
      let obj = {};
      obj.name = item.name;
      obj.color = item.color;
      obj.selected = item.selected;
      category_color1.push(obj);
    });
    column_color.forEach((item) => {
      let obj = {};
      obj.color = item.color;
      obj.selcted = item.selected;
      column_color1.push(obj);
    });

    const color_arr = [];
    category_color1.forEach((item) => {
      color_arr.push(item.color);
    });
    color_arr.reverse();
    category_color1.forEach((item, index) => {
      item.color = color_arr[index];
      if (item.selected) {
        pick_color = item.color;
      }
    });
    column_color1.forEach((item) => {
      if (pick_color == item.color) {
        item.selected = true;
      } else {
        item.selected = false;
      }
    });
    this.setState({
      category_color: category_color1,
      pick_color: pick_color,
      column_color: column_color1,
    });
  };

  colorSelect = () => {
    $(".modal-color").colpick({
      layout: "rgbhex",
      color: this.state.pick_color,
      onBeforeShow: () => {
        $(".modal-color").colpickSetColor(this.state.pick_color, true);
      },
      onSubmit: (...args) => {
        const { category_color, column_color, checkAll } = this.state;
        let category_color1 = [],
          column_color1 = [];
        category_color.forEach((item) => {
          let obj = {};
          obj.name = item.name;
          obj.color = item.color;
          obj.selected = item.selected;
          category_color1.push(obj);
        });
        column_color.forEach((item) => {
          let obj = {};
          obj.color = item.color;
          obj.selcted = item.selected;
          column_color1.push(obj);
        });

        let pick_color = "#" + args[1];
        if (checkAll) {
          category_color1.forEach((item) => {
            item.color = pick_color;
          });
        } else {
          category_color1.forEach((item) => {
            if (item.selected) {
              item.color = pick_color;
            }
          });
        }

        column_color1.forEach((item) => {
          item.selected = item.color == pick_color ? true : false;
        });

        this.setState({
          pick_color: pick_color,
          category_color: category_color1,
          column_color: column_color1,
        });
        $(".modal-color").colpickHide();
      },
    });
  };

  formValueChange = (value) => {
    this.setState(
      {
        color_name: value,
        reLoad: true,
      },
      () => {
        this.setState({
          reLoad: false,
        });
      }
    );
  };

  checkboxChange = (e) => {
    let { category_color, color_name, pick_color, column_color } = this.state;
    const value = e.target.checked;
    let category_color1 = [],
      column_color1 = [];
    category_color.forEach((item) => {
      let obj = {};
      obj.name = item.name;
      obj.color = item.color;
      obj.selected = item.selected;
      category_color1.push(obj);
    });
    column_color.forEach((item) => {
      let obj = {};
      obj.color = item.color;
      obj.selcted = item.selected;
      column_color1.push(obj);
    });

    if (value) {
      let selcted_color = "";
      category_color1.forEach((item) => {
        item.color = pick_color;
        if (item.selected) {
          selcted_color = item.color;
        }
      });
      column_color1.forEach((item) => {
        if (item.color == selcted_color) {
          item.selected = true;
          pick_color = item.color;
        } else {
          item.selected = false;
        }
      });
    } else {
      category_color1.forEach((item, index) => {
        item.color = this.props.valueArr[color_name][index];
      });
      let selcted_color = "";
      category_color1.forEach((item) => {
        if (item.selected) {
          selcted_color = item.color;
        }
      });
      column_color1.forEach((item) => {
        if (item.color == selcted_color) {
          item.selected = true;
          pick_color = item.color;
        } else {
          item.selected = false;
        }
      });
    }

    this.setState({
      category_color: category_color1,
      column_color: column_color1,
      checkAll: e.target.checked,
      pick_color: pick_color,
    });
  };

  handleCancel = () => {
    let old_obj = this.props.old_obj;
    if (old_obj.pick_color) {
      this.setState({
        category_color: old_obj.category_color,
        pick_color: old_obj.pick_color,
        column_color: old_obj.column_color,
        color_name: old_obj.color_name,
        checkAll: old_obj.checkAll,
      });
    }
    this.props.handleCancel(false);
  };

  handleOk = () => {
    const { checkAll, category_color, column_color, pick_color, color_name } =
      this.state;
    const old_obj = {
      checkAll: checkAll,
      category_color: category_color,
      column_color: column_color,
      pick_color: pick_color,
      color_name: color_name,
    };
    this.props.handleOk(old_obj);
  };

  selectColor = (name, color) => {
    let { category_color, column_color, pick_color } = this.state;
    let category_color1 = [],
      column_color1 = [];

    category_color.forEach((item) => {
      let obj = {};
      obj.name = item.name;
      obj.color = item.color;
      obj.selected = item.selected;
      category_color1.push(obj);
    });
    category_color1.forEach((item) => {
      item.selected = item.name == name ? true : false;
      if (item.name == name) {
        pick_color = item.color;
      }
    });

    column_color.forEach((item) => {
      let obj = {};
      obj.color = item.color;
      obj.selcted = item.selected;
      column_color1.push(obj);
    });
    column_color1.forEach((item) => {
      item.selected = item.color == color ? true : false;
    });

    this.setState({
      category_color: category_color1,
      column_color: column_color1,
      pick_color: pick_color,
    });
  };

  selectDetailColor = (color) => {
    let { category_color, column_color, pick_color } = this.state;
    let column_color1 = [],
      category_color1 = [];
    column_color.forEach((item) => {
      let obj = {};
      obj.color = item.color;
      obj.selected = item.selected;
      column_color1.push(obj);
    });
    column_color1.forEach((item) => {
      item.selected = item.color == color ? true : false;
    });

    category_color.forEach((item) => {
      let obj = {};
      obj.name = item.name;
      obj.color = item.color;
      obj.selected = item.selected;
      category_color1.push(obj);
    });

    if (!this.state.checkAll) {
      category_color1.forEach((item) => {
        if (item.selected) {
          item.color = color;
          pick_color = color;
        }
      });
    } else {
      category_color1.forEach((item) => {
        item.color = color;
        pick_color = color;
      });
    }

    this.setState({
      category_color: category_color1,
      column_color: column_color1,
      pick_color: pick_color,
    });
  };

  render() {
    const {
      modalVisible,
      column_color,
      color_name,
      category_color,
      pick_color,
      checkAll,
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
              {category_color.map((item) => {
                return (
                  <div
                    className="list-detail"
                    key={item.name}
                    style={{
                      cursor: "pointer",
                      background: item.selected ? "#E7E7E7" : "#ffffff",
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

            <div
              className="mec-footer-block"
              onClick={this.colorReverse}
            >
              <IconFont icon="icon-paixu" />
              <span className="mecf-block-txt">颜色反转</span>
            </div>
          </div>

          <div className="middle-container"></div>

          <div className="right-container">
            <div className="middle-select-other">
              <div className="title">配色方案</div>
              <div className="middle-select-other-else">
                <Select
                  value={color_name}
                  className="chart-color-select new-right-element"
                  onChange={(value) => this.formValueChange(value)}
                >
                  {this.props.coloArr.map((item, index) => {
                    return (
                      <Option
                        key={index}
                        value={item.value}
                      >
                        <div className="select-icon-column">
                          <IconFontSymbol icon={item.icon} />
                          <span> {item.name}</span>
                        </div>
                      </Option>
                    );
                  })}
                </Select>
                <div className="pick-color-container pick-color-container-other">
                  <div
                    className="color-type"
                    style={{ background: pick_color }}
                  ></div>
                  <div className="color-text modal-color">自定义颜色</div>
                </div>
              </div>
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

            <div className="select-all">
              <Checkbox
                checked={checkAll}
                onChange={this.checkboxChange}
              >
                应用所有
              </Checkbox>
            </div>
          </div>
        </div>
      </Modal>
    );
  }
}

export default ColorModalComponent;
