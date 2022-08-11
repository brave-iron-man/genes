import React, { Component } from "react";
import {
  Input,
  Table,
  Upload,
  message,
  Select,
  Modal,
  Icon,
  Tooltip
} from "antd";
import api from "../../../fetch/fetch";
import { handleFetchPostJson, handleFetchGet } from "../../../request/request";
import { storageFn } from "../../../utils/utils";
import { stripscript } from "../../../utils/tableMethods";
import { IconFontSymbol, IconFont } from "../IconFontComponent";
import YunbeiCountContainer from "./YunbeiCountContainer";
import $ from "jquery";
import "../../../style/pca3d";

const selectList = [
  { name: "Default Pathway", value: "ko" },
  { name: "Arabidopsis thaliana (thale cress)", value: "ath" },
  { name: "Bos taurus (cow)", value: "bta" },
  { name: "Drosophila melanogaster (fruit fly)", value: "dme" },
  { name: "Danio rerio (zebrafish)", value: "dre" },
  { name: "Gallus gallus (chicken)", value: "gga" },
  { name: "Glycine max (soybean)", value: "gmx" },
  { name: "Homo sapiens (human)", value: "hsa" },
  { name: "Mus musculus (mouse)", value: "mmu" },
  { name: "Ovis aries (sheep)", value: "oas" },
  { name: "Rattus norvegicus (rat)", value: "rno" },
  { name: "Solanum lycopersicum (tomato)", value: "sly" },
  { name: "Sus scrofa (pig)", value: "ssc" },
  { name: "Zea mays (maize)", value: "zma" },
  { name: "", value: "other-select-icon" }
];

const { Option } = Select;
const { Search } = Input;
class UploadEnrichment extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tableIndex: 0,
      visible: false,
      input_str: "",
      short_name: "",
      total: 0,
      current: 1,
      pageSize: 5,
      dataSource: [],
      isUpload: false
    };
  }

  componentDidMount() {
    if (this.props.isKegg) {
      this.getData(this.state.current, this.state.input_str);
    }
  }

  getData = (current, input_str) => {
    handleFetchPostJson("/plottool/sepcies/", {
      page: current,
      input_str: input_str
    }).then(res => {
      if (res.data.code === 2000) {
        this.setState(
          {
            dataSource: res.data.result_list,
            total: res.data.total_page
          },
          () => {
            const value = stripscript(this.state.short_name);
            $(`.select-button${value}`).css("color", "#1890ff");
            $(`.modal-table-div[value != select-button${value}]`).css(
              "color",
              "rgba(0,0,0,0.6)"
            );
          }
        );
      }
    });
  };

  tabBable = index => {
    this.setState(() => ({
      tableIndex: index
    }));
  };

  showUpload = () => {
    this.props.showUpload();
  };

  fileTab = value => {
    this.props.fileTab(value);
  };

  beforeUpload = value => {
    this.props.beforeUpload(value);
  };

  fileChange = value => {
    this.props.fileChange(value);
  };

  download = () => {
    if (!this.props.downloadUrl) {
      message.error("示例文件不存在！");
    } else {
      handleFetchPostJson(api.down_sample, {
        sample_file: this.props.downloadUrl
      }).then(res => {
        if (res.data.code === 2000) {
          location.href = res.data.sample_url;
        } else {
          message.error("请先登入，然后点击下载！");
        }
      });
    }
  };

  showUpload2 = () => {
    this.props.showUpload2();
  };

  fileTab2 = value => {
    this.props.fileTab2(value);
  };

  beforeUpload2 = value => {
    this.props.beforeUpload2(value);
  };

  fileChange2 = value => {
    this.props.fileChange2(value);
  };

  download2 = () => {
    if (!this.props.downloadUrl2) {
      message.error("示例文件不存在！");
    } else {
      handleFetchPostJson(api.down_sample, {
        sample_file: this.props.downloadUrl2
      })
        .then(res => {
          if (res.data.code === 2000) {
            location.href = res.data.sample_url;
          } else {
            message.error("请先登入，然后点击下载！");
          }
        })
        .catch(err => {});
    }
  };

  submitImg = () => {
    this.props.submitImg();
  };

  selectPathway = value => {
    if (value == "other-select-icon") {
      this.setState(
        {
          visible: true,
          short_name: this.props.pathway
        },
        () => {
          if (this.props.pathway !== "") {
            const value = stripscript(this.props.pathway);
            setTimeout(() => {
              $(`.select-button${value}`).css("color", "#1890ff");
              $(`.modal-table-div[value != select-button${value}]`).css(
                "color",
                "rgba(0,0,0,0.6)"
              );
            }, 100);
          }
        }
      );
    } else {
      this.props.pathWaycallBack(value);
      this.setState({
        short_name: value
      });
    }
  };

  createComparison = () => {
    this.setState({
      visible: false
    });
    this.props.pathWaycallBack(this.state.short_name);
  };

  cancelClick = () => {
    this.setState({
      visible: false
    });
  };

  searchMethod = value => {
    this.setState({
      input_str: value
    });
    this.getData(this.state.page, value);
  };

  pageChage = page => {
    this.setState({ current: page });
    this.getData(page, this.state.input_str);
  };

  selectRow = record => {
    this.setState({
      short_name: record.short_name
    });
    const value = stripscript(record.short_name);
    $(`.select-button${value}`).css("color", "#1890ff");
    $(`.modal-table-div[value != select-button${value}]`).css(
      "color",
      "rgba(0,0,0,0.6)"
    );
  };

  render() {
    const uploadProps = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
        var arr = [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          this.props.callBackFile(
            { error: "文件格式不正确！" },
            false,
            "first_props"
          );
          return false;
        } else if (file.size / 1024 / 1024 > 50) {
          this.props.callBackFile(
            { error: "文件最大不超过50M！" },
            false,
            "first_props"
          );
          return false;
        }
      },
      onError: () => {
        this.props.callBackFile(
          { error: "文件上传失败" },
          false,
          "first_props"
        );
      },
      customRequest: ({ file, onError }) => {
        this.setState({
          isUpload: true
        });
        handleFetchGet(api.storage).then(res => {
          if (res.data.code === 2000) {
            let storage =
              res.data.storage.indexOf("M") !== -1
                ? res.data.storage.replace(/M/, "") / 1024
                : Number(res.data.storage.replace(/G/, ""));
            let storageAll = Number(res.data.total_storage.replace(/G/, ""));
            if (storage + 0.2 + file.size / 1024 / 1024 / 1024 <= storageAll) {
              const formData = new FormData();
              formData.append("localfile", file);
              handleFetchPostJson("plot/uploadlocal/", formData)
                .then(res => {
                  if (res.data.code === 2000) {
                    this.setState({ isUpload: false });
                    this.props.callBackFile(res.data, true, "first_props");
                  } else {
                    this.setState({ isUpload: false });
                    this.props.callBackFile(
                      {
                        error:
                          (res && res.data && res.data.message) ||
                          "文件格式有问题，请重新上传！"
                      },
                      false,
                      "first_props"
                    );
                  }
                })
                .catch(onError);
            } else {
              this.setState({ isUpload: false });
              message.error("存储空间已达上限！");
            }
          }
        });
      }
    };

    const uploadProps2 = {
      showUploadList: false,
      accept: ".txt, .csv, .tsv",
      beforeUpload: file => {
        var arr = [".txt", ".tsv", ".csv"];
        var name = file.name.substr(file.name.length - 4);
        if (arr.indexOf(name) === -1) {
          this.props.callBackFile(
            {
              error: "文件格式不正确！"
            },
            false,
            "second_props"
          );
          return false;
        } else if (file.size / 1024 / 1024 > 50) {
          this.props.callBackFile(
            {
              error: "文件最大不超过50M！"
            },
            false,
            "second_props"
          );
          return false;
        }
      },
      onError: () => {
        this.props.callBackFile(
          {
            error: "文件上传失败"
          },
          false,
          "second_props"
        );
      },
      customRequest: ({ file, onError }) => {
        handleFetchGet(api.storage).then(res => {
          if (res.data.code === 2000) {
            let storage =
              res.data.storage.indexOf("M") !== -1
                ? res.data.storage.replace(/M/, "") / 1024
                : Number(res.data.storage.replace(/G/, ""));
            let storageAll = Number(res.data.total_storage.replace(/G/, ""));
            if (storage + 0.2 + file.size / 1024 / 1024 <= storageAll) {
              const formData = new FormData();
              formData.append("localfile", file);
              handleFetchPostJson("plot/uploadlocal/", formData)
                .then(res => {
                  if (res.data.code === 2000) {
                    this.props.callBackFile(res.data, true, "second_props");
                  } else {
                    this.props.callBackFile(
                      {
                        error:
                          (res && res.data && res.data.message) ||
                          "文件格式有问题，请重新上传！"
                      },
                      false,
                      "second_props"
                    );
                  }
                })
                .catch(onError);
            } else {
              message.error("存储空间已达上限！");
            }
          }
        });
      }
    };

    const columns = [
      {
        title: "Name",
        dataIndex: "name",
        key: "name",
        align: "center",
        render: (text, record) => {
          return (
            <span
              value={`select-button${stripscript(record.short_name)}`}
              className={`modal-table-div select-button${stripscript(
                record.short_name
              )}`}
            >
              {record.name}
            </span>
          );
        }
      },
      {
        title: "Abbreviation",
        dataIndex: "short_name",
        key: "short_name",
        align: "center",
        render: (text, record) => {
          return (
            <span
              value={`select-button${stripscript(record.short_name)}`}
              className={`modal-table-div select-button${stripscript(
                record.short_name
              )}`}
            >
              {record.short_name}
            </span>
          );
        }
      },
      {
        title: "Operation",
        dataIndex: "Operation",
        key: "Operation",
        align: "center",
        render: (text, record) => {
          return (
            <span
              value={`select-button${stripscript(record.short_name)}`}
              className={`modal-table-div select-button${stripscript(
                record.short_name
              )}`}
            >
              <IconFont
                icon="icon-g_select"
                style={{
                  fontSize: "15px",
                  marginRight: "5px"
                }}
              />
            </span>
          );
        }
      }
    ];
    return (
      <div
        className={`chart-data chart-tab-left ${
          this.props.tab === 0 ? " show" : " hide"
        }`}
      >
        <Modal
          centered
          visible={this.state.visible}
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
              选择物种
            </div>
          }
          onOk={this.createComparison}
          onCancel={this.cancelClick}
          width={700}
        >
          <div className="pathway-modal-container">
            <Search
              placeholder=""
              onSearch={value => this.searchMethod(value)}
              enterButton
              style={{ width: "300px", marginBottom: "20px" }}
            />

            <Table
              bordered={true}
              columns={columns}
              dataSource={this.state.dataSource}
              pagination={{
                total: this.state.total,
                current: this.state.current,
                pageSize: this.state.pageSize,
                size: "small",
                onChange: this.pageChage
              }}
              onRow={record => ({
                onClick: () => {
                  this.selectRow(record);
                }
              })}
              rowKey={(record, index) => `tableKey${index}`}
            />

            <div
              style={{
                display: "flex",
                alignItems: "center",
                position: "relative",
                top: "-40px",
                width: "300px"
              }}
            >
              <span>已选择物种</span>
              <Input
                value={this.state.short_name}
                disabled={true}
                style={{ width: "120px", marginLeft: "20px" }}
              />
            </div>
          </div>
        </Modal>
        <div style={{ height: "80px", position: "relative" }}>
          <div className="upload" style={{ marginTop: "-10px" }}>
            <div className="upload-item1">
              <div
                className="subtitle"
                style={{
                  marginRight: "20px",
                  position: "relative",
                  top: "8px"
                }}
              >
                注释信息
                {/* <span
                  style={{
                    position: "absolute",
                    right: "-8px",
                    top: "2px",
                    color: "red"
                  }}
                >
                  *
                </span> */}
              </div>
              <Input
                value={
                  this.props.plot_file_path &&
                  this.props.plot_file_path.split("/")[
                    this.props.plot_file_path.split("/").length - 1
                  ]
                }
                disabled={true}
                placeholder="文件上传目录"
                className="upload-in"
                style={
                  this.props.isFontweight
                    ? { color: "black", width: "180px" }
                    : { width: "180px" }
                }
              />
              <div onClick={this.showUpload} className="upload-btn">
                <img src={require("../../../image/upload-icon.png")} alt="" />
                <span>文件上传</span>
              </div>
            </div>
            {/* 上传方式 */}
            <div
              className={`upload-item2${this.props.select ? " show" : " hide"}`}
            >
              <div className="top">
                {/* 本地上传 */}
                <div
                  onClick={() => this.fileTab(1)}
                  className={`local-box${
                    storageFn("token") ? " local-hover" : " not-allowed"
                  }`}
                >
                  <Upload
                    disabled={storageFn("token") ? false : true}
                    {...uploadProps}
                  >
                    <div
                      className={`local${
                        this.props.fileState === 1 ? " s-local" : ""
                      }`}
                    ></div>
                    <div
                      className={`local-txt${
                        this.props.fileState === 1 ? " file-active" : ""
                      }`}
                    >
                      本地文件
                    </div>
                  </Upload>
                </div>
                {/* 云端文件 */}
                <div
                  onClick={() => this.fileTab(2)}
                  className={`cloud-box${
                    storageFn("token") ? " cloud-hover" : " not-allowed"
                  }`}
                >
                  <div
                    className={`cloud${
                      this.props.fileState === 2 ? " s-cloud" : ""
                    }`}
                  ></div>
                  <div
                    className={`cloud-txt${
                      this.props.fileState === 2 ? " file-active" : ""
                    }`}
                  >
                    云端文件
                  </div>
                </div>
                {/* 示例文件 */}
                <div onClick={() => this.fileTab(3)} className="example-box">
                  <div
                    className={`example${
                      this.props.fileState === 3 ? " s-example" : ""
                    }`}
                  ></div>
                  <div
                    className={`example-txt${
                      this.props.fileState === 3 ? " file-active" : ""
                    }`}
                  >
                    示例文件
                  </div>
                </div>
              </div>
              <div className="bottom">
                <div className="bottom-item1">支持文件类型：</div>
                <div className="bottom-item2">txt、tsv、csv</div>
                <a
                  style={{ marginLeft: 5 }}
                  onClick={this.download}
                  className={this.props.downloadUrl ? "" : "hide"}
                >
                  (下载示例)
                </a>
              </div>
            </div>
          </div>
          {!this.props.uploadState &&
            this.state.isUpload &&
            this.props.isGoEnrichment && (
              <div
                style={{
                  position: "absolute",
                  top: "40px",
                  left: "76px",
                  display: "flex",
                  alignItems: "center"
                }}
              >
                <Icon
                  type="sync"
                  spin
                  style={{ fontSize: "20px", marginRight: "5px" }}
                />
                <span>正在上传...</span>
              </div>
            )}

          <div
            className={`file-err${
              this.props.uploadState ? " success-color" : ""
            }`}
            style={{
              position: "relative",
              top: "-10px",
              left: "70px",
              display: "inline-block"
            }}
          >
            {this.props.error}
          </div>
        </div>

        {/* 
        
        */}

        <div style={{ height: "80px" }}>
          <div className="upload" style={{ marginTop: "-15px" }}>
            <div className="upload-item1">
              <div
                className="subtitle"
                style={{
                  marginRight: "20px",
                  position: "relative",
                  top: "8px"
                }}
              >
                基因列表
              </div>
              <Input
                value={
                  this.props.plot_file_path2 &&
                  this.props.plot_file_path2.split("/")[
                    this.props.plot_file_path2.split("/").length - 1
                  ]
                }
                disabled={true}
                placeholder="文件上传目录"
                className="upload-in"
                style={
                  this.props.isFontweight2
                    ? { color: "black", width: "180px" }
                    : { width: "180px" }
                }
              />
              <div onClick={this.showUpload2} className="upload-btn">
                <img src={require("../../../image/upload-icon.png")} alt="" />
                <span>文件上传</span>
              </div>
            </div>
            {/* 上传方式 */}
            <div
              className={`upload-item2${
                this.props.select2 ? " show" : " hide"
              }`}
            >
              <div className="top">
                {/* 本地上传 */}
                <div
                  onClick={() => this.fileTab2(1)}
                  className={`local-box${
                    storageFn("token") ? " local-hover" : " not-allowed"
                  }`}
                >
                  <Upload
                    disabled={storageFn("token") ? false : true}
                    {...uploadProps2}
                  >
                    <div
                      className={`local${
                        this.props.fileState2 === 1 ? " s-local" : ""
                      }`}
                    ></div>
                    <div
                      className={`local-txt${
                        this.props.fileState2 === 1 ? " file-active" : ""
                      }`}
                    >
                      本地文件
                    </div>
                  </Upload>
                </div>
                {/* 云端文件 */}
                <div
                  onClick={() => this.fileTab2(2)}
                  className={`cloud-box${
                    storageFn("token") ? " cloud-hover" : " not-allowed"
                  }`}
                >
                  <div
                    className={`cloud${
                      this.props.fileState2 === 2 ? " s-cloud" : ""
                    }`}
                  ></div>
                  <div
                    className={`cloud-txt${
                      this.props.fileState2 === 2 ? " file-active" : ""
                    }`}
                  >
                    云端文件
                  </div>
                </div>
                {/* 示例文件 */}
                <div onClick={() => this.fileTab2(3)} className="example-box">
                  <div
                    className={`example${
                      this.props.fileState2 === 3 ? " s-example" : ""
                    }`}
                  ></div>
                  <div
                    className={`example-txt${
                      this.props.fileState2 === 3 ? " file-active" : ""
                    }`}
                  >
                    示例文件
                  </div>
                </div>
              </div>
              <div className="bottom">
                <div className="bottom-item1">支持文件类型：</div>
                <div className="bottom-item2">txt、tsv、csv</div>
                <a
                  style={{ marginLeft: 5 }}
                  onClick={this.download2}
                  className={this.props.downloadUrl2 ? "" : "hide"}
                >
                  (下载示例)
                </a>
              </div>
            </div>
          </div>
          <div
            className={`file-err${
              this.props.uploadState2 ? " success-color" : ""
            }`}
            style={{
              position: "relative",
              top: "-10px",
              left: "70px",
              display: "inline-block"
            }}
          >
            {this.props.error2}
          </div>
        </div>
        {this.props.isKegg ? (
          <div style={{ height: "80px" }}>
            <div className="upload" style={{ marginTop: "-15px" }}>
              <div className="upload-item1">
                <div
                  className="subtitle"
                  style={{
                    marginRight: "20px",
                    position: "relative",
                    top: "8px"
                  }}
                >
                  参考物种
                </div>
                <Select
                  value={this.props.pathway}
                  style={{ width: "310px" }}
                  onChange={value => this.selectPathway(value)}
                  className="uploadfile-violin"
                >
                  {selectList.map(item =>
                    item.value === "other-select-icon" ? (
                      <Option value="other-select-icon" key="other-select-icon">
                        <IconFontSymbol
                          icon="icon-add_group"
                          style={{ fontSize: "12px", marginRight: "5px" }}
                        />
                        选择其他物种
                      </Option>
                    ) : (
                      <Option key={item.value} value={item.value}>
                        {item.name}
                      </Option>
                    )
                  )}
                </Select>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div style={{ height: "80px" }}>
              <div className="upload" style={{ marginTop: "-15px" }}>
                <div className="upload-item1">
                  <div
                    className="subtitle"
                    style={{
                      marginRight: "20px",
                      position: "relative",
                      top: "8px"
                    }}
                  >
                    检验方法
                  </div>
                  <Select
                    value={this.props.padjustMethod}
                    style={{ width: "180px" }}
                    onChange={value =>
                      this.props.valueChange(value, "padjustMethod")
                    }
                  >
                    <Option value="BH">BH</Option>
                    <Option value="Bonferroni">Bonferroni</Option>
                    <Option value="Holm">Holm</Option>
                  </Select>
                </div>
              </div>
            </div>

            <div style={{ height: "80px" }}>
              <div className="upload" style={{ marginTop: "-15px" }}>
                <div className="upload-item1">
                  <div
                    className="subtitle"
                    style={{
                      marginRight: "20px",
                      position: "relative",
                      top: "8px"
                    }}
                  >
                    条目数目
                  </div>
                  <Input
                    value={this.props.topN}
                    onChange={e =>
                      this.props.valueChange(e.target.value, "topN")
                    }
                    style={{ width: "180px" }}
                    placeholder="1~30之间的整数"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 查看数据 */}
        <div className="subtitle" style={{ marginTop: "-15px" }}>
          查看数据
          <Tooltip placement="top" title="下框仅展示部分上传数据">
            <Icon
              type="question-circle"
              style={{
                marginLeft: "5px",
                fontSize: "14px",
                cursor: "pointer",
                color: "rgba(0, 0, 0, 0.4)"
              }}
            />
          </Tooltip>
        </div>

        <ul className="table-ul" style={{ marginTop: "-10px" }}>
          <li
            onClick={() => this.tabBable(0)}
            className={`${!this.state.tableIndex ? "table-active" : ""}`}
          >
            注释信息
          </li>
          <li
            onClick={() => this.tabBable(1)}
            className={`${this.state.tableIndex === 1 ? "table-active" : ""}`}
          >
            基因列表
          </li>
        </ul>
        <div className={`table${!this.state.tableIndex ? " show" : " hide"}`}>
          <Table
            className={`${
              this.props.columns.length === 1
                ? "table-one"
                : this.props.columns.length === 2
                ? "table-two"
                : this.props.columns.length === 3
                ? "table-three"
                : ""
            }`}
            pagination={false}
            scroll={{ x: 384, y: 197 }}
            bordered={true}
            columns={this.props.columns}
            dataSource={this.props.data}
            align="center"
            rowKey={(record, index) => `tableKey${index}`}
          />
        </div>

        <div
          className={`table${this.state.tableIndex === 1 ? " show" : " hide"}`}
        >
          <Table
            className={`${
              this.props.columns2.length === 1
                ? "table-one"
                : this.props.columns2.length === 2
                ? "table-two"
                : this.props.columns2.length === 3
                ? "table-three"
                : ""
            }`}
            pagination={false}
            scroll={{ x: 384, y: 197 }}
            bordered={true}
            columns={this.props.columns2}
            dataSource={this.props.data2}
            align="center"
            rowKey={(record, index) => `tableKey${index}`}
          />
        </div>
        {/* 提交绘图 */}
        <div className="submit-box" style={{ paddingBottom: "15px" }}>
          <YunbeiCountContainer />
          {this.props.submitTxt.length > 4 ? (
            <div className="submit linear-gradient-btn-hover">
              {this.props.submitTxt}
            </div>
          ) : this.props.submitState === 2 ? (
            <div
              className={`submit linear-gradient-btn"
              }`}
            >
              {this.props.submitTxt}
            </div>
          ) : (
            <div
              onClick={this.submitImg}
              className={`submit${
                this.props.submitState
                  ? " submit-disable"
                  : " linear-gradient-btn-hover"
              }`}
            >
              {this.props.submitTxt}
            </div>
          )}
        </div>
      </div>
    );
  }
}

export default UploadEnrichment;
