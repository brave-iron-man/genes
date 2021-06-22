import React, { Component } from "react";
import { Icon, Select, Tooltip, Modal, Input, message } from "antd";
import { renderOptionMethod } from "../../../utils/tableMethods";
import { IconFont } from "../../common/IconFontComponent";

const pattern = new RegExp(
  "[`~!@#$^&*()=|{}':;',\\[\\].<>/?~！@#￥……&*（）——|{}【】‘；：”“'。，、？]"
);
const reg = /^(?!_)(?!.*_$)/i;

class NewComparisonScheme extends Component {
  constructor(props) {
    super(props);
    this.state = {
      method_title: "",
      method: "",
      method1: "none",
      method2: "none",
      detail_list: [],
      origin_data: []
    };
  }

  componentDidMount() {}

  componentDidUpdate() {
    if (this.props.isUpdateModal) {
      this.state.origin_data =
        this.props.methodArr.length > 0 ? this.props.methodArr : [];
      this.state.method =
        this.props.methodArr.length > 0 ? this.props.methodArr[0].name : "";
      if (this.props.methodArr[0] !== undefined) {
        let arr = [];
        this.props.methodArr[0].data.forEach(item => {
          arr.push(item);
        });
        this.state.detail_list = arr;
      }
    }
  }

  selectChange = (value, name) => {
    if (name == "method1" && value == this.state.method2 && value !== "none") {
      message.warning("对照组与处理组不能相同");
      return false;
    }
    if (name == "method2" && value == this.state.method1 && value !== "none") {
      message.warning("对照组与处理组不能相同");
      return false;
    }

    if (name == "method") {
      const { origin_data, detail_list } = this.state;
      let arr = [];
      detail_list.length = 0;
      origin_data.forEach(item => {
        if (value === item.value) {
          item.data.forEach(items => {
            arr.push(items);
          });
        }
      });
      this.setState({
        detail_list: arr
      });
    }

    this.setState({
      [name]: value
    });
  };

  createClick = () => {
    const { detail_list } = this.state;
    if (this.state.method1 === "none") {
      message.warning("请选择对照组！");
      return false;
    }
    if (this.state.method2 === "none") {
      message.warning("请选择处理组！");
      return false;
    }

    let str = `${this.state.method1}_vs_${this.state.method2}`;
    if (detail_list.includes(str)) {
      message.warning("列表中已有此对比方案，请重新选择");
      return false;
    }
    detail_list.push(str);
    this.setState({
      detail_list: detail_list
    });
  };

  onInputChange = e => {
    this.setState({
      method_title: e.target.value
    });
  };

  cancelClick = () => {
    this.setState({
      detail_list: [],
      method1: "none",
      method2: "none",
      method_title: ""
    });
    this.props.cancelClick();
  };
  deleteDetail = value => {
    const { detail_list } = this.state;
    detail_list.splice(detail_list.indexOf(value), 1);
    this.setState({
      detail_list: detail_list
    });
  };

  createComparison = () => {
    if (this.state.method_title.trim() == "") {
      message.warning("请填写比较组方案名称");
      return false;
    }
    if (this.state.detail_list.length == 0) {
      message.warning("比较方案列表不能为空");
      return false;
    }
    if (
      pattern.test(this.state.method_title) == true ||
      reg.test(this.state.method_title) == false
    ) {
      message.warning("请输入符合要求的比较组方案名称！");
      return false;
    }

    let methodArr = this.props.methodArr;
    for (let item of methodArr) {
      if (item.value !== "none") {
        if (this.state.method_title === item.value) {
          message.warning("比较方案中已有此比较方案名称，请重新输入！");
          return false;
        }
      }
    }

    let list = [];
    this.props.resultArr &&
      this.props.resultArr.forEach(item => {
        let obj = {};
        obj["name"] = item.group;
        obj["value"] = item.group;
        list.push(item.group);
      });

    let params = {
      map_name: this.props.treat,
      project_id: this.props.project_id,
      map_list: list.toString(),
      compare_name: this.state.method_title,
      compare_detail: this.state.detail_list
    };
    this.cancelClick();
    this.props.createComparison(params);
  };

  swapClick = () => {
    this.state.method1 = [
      this.state.method2,
      (this.state.method2 = this.state.method1)
    ][0];
    this.forceUpdate();
  };

  render() {
    const list = [];
    this.props.resultArr.forEach(item => {
      let obj = {};
      obj["name"] = item.group;
      obj["value"] = item.group;
      list.push(item.group);
    });
    list.unshift({ name: "请选择", value: "none" });
    return (
      <Modal
        centered
        visible={this.props.visible}
        okText="确认"
        cancelText="取消"
        title={
          <div
            style={{
              textAlign: "center",
              fontSize: "18px",
              fontFamily: "PingFang",
              fontWeight: "bold",
              color: "rgba(0,0,0,0.8)"
            }}
          >
            新建方案
          </div>
        }
        onOk={this.createComparison}
        onCancel={this.cancelClick}
        width={662}
      >
        <div className="comparison-container">
          <div className="top-container">
            <div className="detail-container">
              <div className="left-label">比较组方案名称</div>
              <div className="right-input">
                <Input
                  value={this.state.method_title}
                  onChange={this.onInputChange}
                  placeholder=""
                  style={{ width: "180px" }}
                />
                <Tooltip
                  title={
                    <div>
                      <div>·不能包含空格特殊字符；</div>
                      <div>·最后一个字符不能为下划线；</div>
                    </div>
                  }
                  placement="top"
                >
                  <span
                    style={{
                      marginLeft: "10px",
                      cursor: "pointer",
                      opacity: 0.4
                    }}
                  >
                    <IconFont icon="icon-doubt" />
                  </span>
                </Tooltip>
              </div>
            </div>

            <div className="detail-container">
              <div className="left-label">基于方案调整</div>
              <div className="right-input">
                <Select
                  value={this.state.method}
                  onChange={value => this.selectChange(value, "method")}
                  style={{ width: "180px" }}
                >
                  {renderOptionMethod(this.props.methodArr)}
                </Select>
              </div>
            </div>
          </div>

          <div className="bottom-container">
            <div className="other-label">比较组设置</div>
            <div className="top-select">
              <span className="left-label">对照组</span>
              <Select
                value={this.state.method1}
                onChange={value => this.selectChange(value, "method1")}
                style={{ width: "120px" }}
                dropdownClassName="top-select-drop"
              >
                {renderOptionMethod(list)}
              </Select>

              <span className="middle-tips" onClick={this.swapClick}>
                <Icon type="swap" />
              </span>

              <span className="left-label">处理组</span>
              <Select
                value={this.state.method2}
                onChange={value => this.selectChange(value, "method2")}
                style={{ width: "120px" }}
                dropdownClassName="top-select-drop"
              >
                {renderOptionMethod(list)}
              </Select>

              <span
                className="diff-exp-container"
                onClick={this.createClick}
                style={{ position: "relative", top: "2px" }}
              >
                <IconFont icon="icon-add_group" />
              </span>
            </div>
            {/* {this.state.detail_list.length != 0 && ( */}
            <div className="bottom-details">
              {this.state.detail_list.map(item => {
                return (
                  <p key={item}>
                    {item}
                    <span onClick={() => this.deleteDetail(item)}>
                      <Icon type="delete" />
                    </span>
                  </p>
                );
              })}
            </div>
            {/* )} */}
          </div>
        </div>
      </Modal>
    );
  }
}

export default NewComparisonScheme;
