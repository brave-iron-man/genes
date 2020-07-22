import React, { Component } from "react";
import { Icon, Select, Tooltip, Modal, Input } from "antd";
import { renderOptionMethod } from "../../../utils/tableMethods";
import { IconFont } from "../../common/IconFontComponent";

const methodArr = [
  { name: "请选择", value: "none" },
  { name: "方案一", value: "first" },
  { name: "方案二", value: "second" },
  { name: "方案三", value: "third" }
];

class NewComparisonScheme extends Component {
  constructor(props) {
    super(props);
    this.state = {
      method: "none"
    };
  }
  componentDidMount() {}

  selectChange = value => {
    this.setState({
      method: value
    });
  };

  render() {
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
              fontFamily: "PingFang-SC-Bold,PingFang-SC",
              fontWeight: "bold",
              color: "rgba(0,0,0,0.8)"
            }}
          >
            新建方案
          </div>
        }
        onOk={this.props.createComparison}
        onCancel={this.props.cancelClick}
        width={662}
      >
        <div className="comparison-container">
          <div className="top-container">
            <div className="detail-container">
              <div className="left-label">比较组方案名称</div>
              <div className="right-input">
                <Input
                  onChange={this.onChange}
                  placeholder=""
                  style={{ width: "160px" }}
                />
                <Tooltip title={"暂无"} placement="top">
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
                  defaultValue={this.state.method}
                  onChange={value => this.selectChange(value)}
                  style={{ width: "160px" }}
                >
                  {renderOptionMethod(methodArr)}
                </Select>
              </div>
            </div>
          </div>

          <div className="bottom-container">
            <div className="top-select">
              <span className="left-label">对照组</span>
              <Select
                defaultValue={this.state.method}
                onChange={value => this.selectChange(value)}
                style={{ width: "100px" }}
              >
                {renderOptionMethod(methodArr)}
              </Select>

              <span className="middle-tips">VS</span>

              <span className="left-label">处理组</span>
              <Select
                defaultValue={this.state.method}
                onChange={value => this.selectChange(value)}
                style={{ width: "100px" }}
              >
                {renderOptionMethod(methodArr)}
              </Select>

              <span
                className="diff-exp-container"
                onClick={this.showNewGroup}
                style={{ position: "relative", top: "2px" }}
              >
                <IconFont icon="icon-add_group" />
              </span>
            </div>

            <div className="bottom-details">
              <p>
                A_vs_B
                <span>
                  <Icon type="delete" />
                </span>
              </p>
              <p>
                B_vs_C
                <span>
                  <Icon type="delete" />
                </span>
              </p>
              <p>
                C_vs_D
                <span>
                  <Icon type="delete" />
                </span>
              </p>
            </div>
          </div>
        </div>
      </Modal>
    );
  }
}

export default NewComparisonScheme;
