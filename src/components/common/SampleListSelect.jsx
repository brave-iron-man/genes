import React, { Component } from "react";
import {
  Select,
  Input,
  Modal,
  Dropdown,
  Menu,
  Icon,
  message,
  Popover,
  Tooltip
} from "antd";
import { IconFont, IconFontSymbol } from "./IconFontComponent";
// import processApi from "../../fetch/processApi";
// import { handleFetchPostJson } from "../../request/request";
const style = {
  flex: {
    display: "flex"
  },
  alignCenter: {
    alignItems: "center"
  },
  justifyCenter: {
    justifyContent: "center"
  },
  box: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },
  analysisTitle: {
    fontSize: 15,
    color: "rgba(0,0,0,0.6)",
    fontFamily: "PingFangSC-Regular, PingFang SC"
  },
  analysisSelect: {
    width: 210,
    marginLeft: 10
  },
  syncIcon: {
    fontSize: 18,
    marginRight: 20,
    cursor: "pointer",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
    width: 32,
    height: 32,
    borderRadius: 2,
    background: "#f0f0f0"
  },
  icon: {
    display: "flex",
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
    cursor: "pointer",
    borderRadius: 2,
    background: "#f0f0f0"
  },
  sampleId: {
    width: 262,
    marginLeft: 32
  },
  sampleName: {
    width: 262,
    marginLeft: 48
  },
  sampleTitle: {
    fontSize: 14,
    color: "rgba(0,0,0,0.6)",
    fontWeight: "bold",
    fontFamily: "PingFang-SC-Bold,PingFang-SC"
  },
  error: {
    marginLeft: 103,
    color: "#ff5050"
  }
};

export default class SampleListSelect extends Component {
  state = {
    renameSelectValue: "",
    renameValue: "",
    spin: false
  };

  componentDidMount() {}
  componentDidUpdate(prevProps, prevState) {}
  componentWillUnmount() {
    clearTimeout(this.timer);
  }

  // 旋转时间
  spinTimeFn = () => {
    const { spinTime } = this.props;
    clearTimeout(this.timer);
    this.setState({
      spin: true
    });
    this.timer = setTimeout(
      () => {
        this.setState({
          spin: false
        });
        clearTimeout(this.timer);
      },
      spinTime ? spinTime : 3000
    );
  };
  // 重载
  reload = () => {
    let { spin } = this.state;
    if (spin) return;
    this.spinTimeFn();
    this.props.reload && this.props.reload();
  };

  // 样品选择
  renameSelect = value => {
    this.setState({
      renameSelectValue: value,
      renameValue: value
    });
  };
  // 样品重命名
  renameChange = e => {
    let value = e.target.value;
    if (value.length <= 16) {
      this.setState({
        renameValue: value.replace(/\s+/g, "")
      });
    }
  };

  // 样品确定
  renameOk = () => {
    let arr = [...this.props.renameArr];
    let { renameSelectValue, renameValue } = this.state;
    if (!renameSelectValue) {
      message.warn("请先选择样品名称！");
      return;
    } else if (!renameValue) {
      message.warn("请输入修改后名称！");
      return;
    } else if (arr.findIndex((item, index) => item === renameValue) !== -1) {
      message.warn("该名称已经存在！");
      return;
    }
    let index = arr.findIndex((val, i) => val === renameSelectValue);
    arr[index] = renameValue;
    this.props.showHideRename({
      renameVisible: false,
      renameArr: arr,
      renameValue: ""
    });
    this.setState({
      renameValue: "",
      renameSelectValue: ""
    });
  };
  render() {
    const {
      selectListChange,
      defaultBool,
      selectList,
      selectValue,
      showHideRename,
      renameVisible,
      renameArr,
      rename,
      qzv,
      refresh,
      qzvClick,
      exportArr,
      exportFile
    } = this.props;
    const { renameValue, spin } = this.state;
    const selectListObj = defaultBool
      ? {
          defaultValue: selectValue
        }
      : {
          value: selectValue
        };
    const menu = (
      <Menu>
        {exportArr &&
          !!exportArr.length &&
          exportArr.map((item, index) => (
            <Menu.Item key={item.value}>
              <a onClick={() => exportFile(item.type)}>{item.value}</a>
            </Menu.Item>
          ))}
      </Menu>
    );
    return (
      <div className="analysis-record-component">
        <div style={style.box}>
          <div>
            <span style={style.analysisTitle}>样品列表：</span>
            <Select
              {...selectListObj}
              style={style.analysisSelect}
              onChange={value => selectListChange(value)}
              dropdownMatchSelectWidth={false}
            >
              {selectList &&
                !!selectList.length &&
                selectList.map((item, index) => (
                  <Select.Option
                    value={typeof item === "object" ? item.value : item}
                    key={typeof item === "object" ? item.value : item}
                  >
                    {typeof item === "object" ? item.value : item}
                  </Select.Option>
                ))}
            </Select>
          </div>

          <div style={{ ...style.flex, ...style.alignCenter }}>
            <div style={{ display: "flex" }}>
              <Tooltip placement="top" title="重新加载">
                <Icon
                  type="sync"
                  spin={spin}
                  onClick={this.reload}
                  style={
                    refresh
                      ? style.syncIcon
                      : { ...style.syncIcon, display: "none" }
                  }
                />
              </Tooltip>
              {qzv ? (
                <Popover
                  content={
                    <div style={{ width: "200px" }}>
                      <a onClick={() => qzvClick()}>点击下载qzv文件</a>
                      ，将文件拖入
                      <a
                        target="_blank"
                        rel="noopener noreferrer"
                        href=" https://view.qiime2.cn/"
                      >
                        https://view.qiime2.cn/
                      </a>
                      ,可实现可视化
                    </div>
                  }
                  placement="bottom"
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      width: 32,
                      height: 32,
                      marginRight: 20,
                      background: "#f0f0f0",
                      borderRadius: 2
                    }}
                  >
                    <IconFont
                      icon="icon-qzv"
                      style={{
                        fontSize: 18,
                        color: "#53A9FF"
                      }}
                    />
                  </div>
                </Popover>
              ) : null}

              {rename ? (
                <Tooltip placement="top" title="修改名称">
                  <div
                    onClick={() =>
                      showHideRename({
                        renameVisible: true
                      })
                    }
                    style={{ marginRight: 20 }}
                  >
                    <IconFont icon="icon-edit" style={{ ...style.icon }} />
                  </div>
                </Tooltip>
              ) : null}
            </div>

            {exportArr && !!exportArr.length ? (
              <Dropdown overlay={menu} placement="bottomCenter">
                <div style={style.icon} className="picrust-other">
                  <IconFont icon="icon-download" />
                </div>
              </Dropdown>
            ) : (
              ""
            )}
          </div>
        </div>
        <Modal
          visible={renameVisible}
          okText="确认"
          cancelText="取消"
          title="修改样品名称"
          onOk={this.renameOk}
          forceRender={true}
          destroyOnClose={true}
          onCancel={() =>
            showHideRename({
              renameVisible: false
            })
          }
        >
          <div>
            <span style={style.sampleTitle}>选择样品ID</span>
            <Select
              style={style.sampleId}
              onChange={this.renameSelect}
              placeholder="请选择"
            >
              {renameArr &&
                !!renameArr.length &&
                renameArr.map((val, index) => (
                  <Select.Option value={val} key={val}>
                    {val}
                  </Select.Option>
                ))}
            </Select>
          </div>
          <div style={{ marginTop: 20 }}>
            <span style={style.sampleTitle}>显示名称</span>
            <Input
              value={renameValue}
              style={style.sampleName}
              onChange={this.renameChange}
              placeholder="样品名称(1~16个字符)"
            />
          </div>
        </Modal>
      </div>
    );
  }
}
