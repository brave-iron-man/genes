import React, { Component } from "react";
import {
  Select,
  message,
  Menu,
  Dropdown,
  Icon,
  InputNumber,
  Radio,
  Slider,
  Input,
  Popover,
  Upload,
  Tooltip
} from "antd";
import { storageFn, storageDel, colorPrefix } from "../../utils/utils";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentWordImg from "../common/plotCommon/UploadfileComponentWordImg";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { WordCloudColorArr } from "../common/analysisCommon/FormComponent";
import { IconFontSymbol, IconFont } from "../common/IconFontComponent";
import {
  ChartSet,
  BorderLineSet,
  WordSet
} from "../common/plotCommon/SetComponent";
import { colorRgb, removeColPickMethod } from "../../utils/tableMethods";
import { getShowTableResponse } from "../../utils/getShowTable";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import $ from "jquery";
import Zmage from "react-zmage";
import "../../style/flowerplot";

const { Option, OptGroup } = Select;
const font_list = [
  { name: "Arial", value: "Arial" },
  { name: "Times New Roman", value: "Times New Roman" },
  { name: "宋体", value: "宋体" },
  { name: "黑体", value: "黑体" },
  { name: "simhei", value: "simhei" }
];

class WordCloudImg extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      project_id: "",
      submitTxt: "提交绘图",
      updateTxt: "更新绘图",
      tab: -1,
      submitState: 0,
      updateState: 0,
      project_path: "",
      cloudFile: false,
      error: "",
      uploadState: false,
      plot_file_path: "",
      isFontweight: false,
      downloadUrl: "",
      fileState: 0,
      select: false,

      graphState: false,
      borderLineState: false,
      wordState: false,

      chartParam: {
        colormap: "tab10",
        background_color: "#ffffff",
        scale: 2.5,
        mask_type: "origin",
        mask: ""
      },
      borderLineParam: {
        contour_width: 1,
        contour_color: "#dddddd"
      },
      wordParam: {
        font_path: "simhei",
        min_font_size: 4,
        max_font_size: 100,
        max_words: 200,
        repeat: false,
        relative_scaling: 0,
        stopwords: []
      },
      stopWord: "",
      new_origin_mask: [],
      imgData: ""
    };
    this.timeOut = null;
  }

  componentDidMount() {
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });
    if (storageFn("WordCloudImg")) {
      const plot = JSON.parse(storageFn("WordCloudImg"));
      this.setState({
        chartParam: plot.chartParam,
        borderLineParam: plot.borderLineParam,
        wordParam: plot.wordParam,
        ...plot.submit,
        ...plot.other,
        updateState: 2,
        project_id: plot.project_id
      });
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.previewData(project_id);
      } else {
        this.sampleFn(false);
      }
    }
  }

  previewData = project_id => {
    storageFn("tab", 1);
    this.chartOpen = true;
    let { chartParam, borderLineParam, wordParam } = this.state;
    let param = {
      chartParam: chartParam,
      borderLineParam: borderLineParam,
      wordParam: wordParam
    };
    handleFetchPostJson("/plottool/wordcloud_preview/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let resource = res.data;
        let plot_file_path = resource.data_file.path;
        let project_path = resource.plot_data.png.preview;
        const download_obj = { png: "", pdf: "", table: "", svg: "" };
        download_obj["pdf"] = resource.plot_data.pdf.down_url;
        download_obj["png"] = resource.plot_data.png.down_url;
        download_obj["svg"] = resource.plot_data.svg.down_url;
        download_obj["table"] = resource.plot_data.table.down_url;

        const origin_mask = resource.origin_mask;
        let new_origin_mask = this.dataMethod(origin_mask);
        if (resource.param_data.mask_type == "origin") {
          new_origin_mask.forEach(item => {
            if (item.name == resource.param_data.mask) {
              item.selected = true;
            } else if (item.name !== resource.param_data.mask) {
              item.selected = false;
            }
          });
        }

        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param["chartParam"][key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (borderLineParam.hasOwnProperty(key)) {
            param["borderLineParam"][key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (wordParam.hasOwnProperty(key)) {
            param["wordParam"][key] = value;
          }
        }

        this.setState(
          {
            ...param,
            isFontweight: true,
            show_data: resource.data_file.show_data.join(""),
            new_origin_mask: new_origin_mask,
            plot_file_path: plot_file_path,
            project_path: project_path + "?random=" + new Date().toUTCString(),
            download_obj: download_obj,
            submitState: 2,
            updateState: 2,
            tab: 1,
            project_id: this.props.location.state.project_id
          },
          () => {
            this.saveArg();
          }
        );
      }
    });
  };
  componentDidUpdate() {
    if (this.state.cloudFile && this.props.args.path) {
      this.setState(
        {
          cloudFile: false,
          submitState: 0,
          plot_file_path: this.props.args.path
        },
        () => {
          this.getCloudData(this.props.args.path);
        }
      );
    }
  }

  getCloudData = path => {
    getShowTableResponse(path, true).then(res => {
      if (res.data.code == 2000) {
        this.setState(
          {
            error: "文件上传成功",
            uploadState: true,
            isFontweight: true,
            show_data: res.data.show_data.join("")
          },
          () => {
            this.timeOut = setTimeout(() => {
              this.setState({
                uploadState: false,
                error: ""
              });
            }, 3000);
          }
        );
      } else {
        message.error(res.data.message || "文件上传失败！");
      }
    });
  };

  componentWillUnmount() {
    removeColPickMethod();
    storageDel("tab");
    storageDel("WordCloudImg");
    clearTimeout(this.timeOut);
  }

  dataMethod = arr => {
    let new_origin_mask = [];
    for (let key in arr) {
      let obj = {};
      obj["name"] = key;
      obj["value"] = arr[key];
      new_origin_mask.push(obj);
    }
    new_origin_mask.forEach((item, index) => {
      if (index == 0) {
        item["selected"] = true;
      } else {
        item["selected"] = false;
      }
    });
    return new_origin_mask;
  };

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/wordcloud_sample/").then(res => {
      if (res.data.code === 2000) {
        const data = res.data;
        const download_obj = { png: "", pdf: "", table: "", svg: "" };
        download_obj["pdf"] = data.output_demo.pdf.down_url;
        download_obj["png"] = data.output_demo.png.down_url;
        download_obj["svg"] = data.output_demo.png.down_url;
        download_obj["table"] = data.output_demo.table.down_url;
        const origin_mask = data.origin_mask;
        let new_origin_mask = this.dataMethod(origin_mask);
        this.state.chartParam.mask = new_origin_mask[0].name;

        this.setState({
          plot_file_path: data.input_demo.path,
          downloadUrl: data.input_demo.path,
          show_data: data.input_demo.show_data.join(""),
          isFontweight: isFontweight,
          error: "",
          submitState: 0,
          project_path:
            data.output_demo.png.preview +
            "?random=" +
            new Date().toUTCString(),
          download_obj: download_obj,
          new_origin_mask: new_origin_mask
        });
      } else {
        this.setState({
          downloadUrl: "",
          error: (res && res.data && res.data.message) || "示例文件出错啦"
        });
      }
    });
  };

  tabFn = index => {
    this.setState({
      tab: index
    });
    storageFn("tab", index.toString());
  };

  fileTab = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn(true);
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile: true
      });
    }
    this.setState({
      fileState: index,
      select: false
    });
  };

  showUpload = () => {
    this.setState({
      select: !this.state.select,
      error: ""
    });
  };

  diagramFn = name => {
    if (!storageFn("token")) return false;
    const { graphState, borderLineState, wordState } = this.state;
    switch (name) {
      case "graph":
        this.setState({
          graphState: !graphState
        });
        break;
      case "borderLine":
        this.setState({
          borderLineState: !borderLineState
        });
        break;
      case "word":
        this.setState({
          wordState: !wordState
        });
        break;
    }
  };

  formValueChange = (value, name, param) => {
    const { chartParam, borderLineParam, wordParam } = this.state;
    if (param == "chartParam") {
      chartParam[name] = value;
      if (name == "mask_type") {
        if (value == "origin") {
          chartParam.mask = this.state.new_origin_mask[0].name;
        } else {
          chartParam.mask = this.state.imgData;
        }
      }
    } else if (param == "borderLineParam") {
      borderLineParam[name] = value;
    } else {
      if (name == "stopWord") {
        this.setState({
          stopWord: value
        });
      } else {
        wordParam[name] = value;
      }
    }
    this.setState({
      chartParam: chartParam,
      borderLineParam: borderLineParam,
      wordParam: wordParam
    });
  };

  addWord = () => {
    const { wordParam } = this.state;
    const stopwords = wordParam.stopwords;
    if (stopwords.indexOf(this.state.stopWord) == -1) {
      stopwords.push(this.state.stopWord);
      this.setState(
        {
          wordParam: wordParam,
          stopWord: ""
        },
        () => {
          message.success("添加成功");
        }
      );
    } else {
      message.warning("已经添加过了");
    }
  };

  deleteButton = value => {
    const wordParam = this.state.wordParam;
    const stopwords = wordParam.stopwords;
    stopwords.splice(stopwords.indexOf(value), 1);
    this.setState({
      wordParam: wordParam
    });
  };

  selectClick = value => {
    const new_origin_mask = this.state.new_origin_mask;
    const chartParam = this.state.chartParam;
    chartParam["mask"] = value;
    new_origin_mask.forEach(item => {
      if (value == item.name) {
        item.selected = true;
      } else {
        item.selected = false;
      }
    });
    this.setState({
      new_origin_mask: new_origin_mask,
      chartParam: chartParam
    });
  };

  colorSelectWrap = () => {
    this.colorSelect(".background-color", ".background-color-colpick");
    this.colorSelect(".border-color", ".border-color-colpick");
  };

  fixColor = val => {
    const { chartParam, borderLineParam } = this.state;
    if (val == ".background-color") {
      return colorPrefix(chartParam.background_color);
    } else {
      return colorPrefix(borderLineParam.contour_color);
    }
  };

  colorSelect = (val, el) => {
    const { chartParam, borderLineParam } = this.state;
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        if (val == ".background-color") {
          chartParam.background_color = "#" + hex;
        } else {
          borderLineParam.contour_color = "#" + hex;
        }
        this.setState({
          chartParam: chartParam,
          borderLineParam: borderLineParam
        });
        $(el).colpickHide();
      }
    });
  };

  paramsFn = () => {
    const params = {};
    const {
      chartParam,
      borderLineParam,
      wordParam,
      plot_file_path
    } = this.state;
    let plot_param = Object.assign({}, chartParam, borderLineParam, wordParam);
    params["data_file"] = plot_file_path;
    params["plot_param"] = plot_param;
    return params;
  };

  saveArg = () => {
    const {
      data,
      columns,
      fileState,
      graphState,
      borderLineState,
      wordState,
      submitState,
      project_path,
      chartParam,
      borderLineParam,
      wordParam,
      plot_file_path,
      project_id,
      download_obj,
      new_origin_mask,
      imgData,
      show_data
    } = this.state;

    var plotparams = {
      submit: {
        plot_file_path: plot_file_path
      },
      chartParam: chartParam,
      borderLineParam: borderLineParam,
      wordParam: wordParam,
      project_id: project_id,
      other: {
        data: data,
        columns: columns,
        fileState: fileState,
        graphState: graphState,
        borderLineState: borderLineState,
        wordState: wordState,
        submitState: submitState,
        project_path: project_path,
        download_obj: download_obj,
        new_origin_mask: new_origin_mask,
        imgData: imgData,
        show_data: show_data
      }
    };
    storageFn("WordCloudImg", JSON.stringify(plotparams));
  };

  submitImg = () => {
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return false;
    }
    if (this.state.submitState !== 0) {
      return false;
    }
    let params = this.paramsFn();
    if (
      params.plot_param.mask_type == "custom" &&
      params.plot_param.mask == ""
    ) {
      message.warning("图表形状为自定义状态时，上传的图片不能为空！");
    }
    this.setState({
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson("/plottool/wordcloud/", params)
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            submitState: 0,
            updateState: 0,
            submitTxt: "提交绘图"
          });
          message.warning(res.data.message);
        } else {
          message.success("绘图成功");
          const download_obj = { png: "", pdf: "", table: "", svg: "" };
          download_obj["pdf"] = res.data.plot_data.pdf.down_url;
          download_obj["png"] = res.data.plot_data.png.down_url;
          download_obj["svg"] = res.data.plot_data.svg.down_url;
          download_obj["table"] = res.data.plot_data.table.down_url;
          storageFn("tab", 1);
          this.setState(
            {
              project_path:
                res.data.plot_data.png.preview +
                "?random=" +
                new Date().toUTCString(),
              tab: 1,
              submitState: 2,
              updateState: 2,
              submitTxt: "提交绘图",
              download_obj: download_obj,
              project_id: res.data.project_id
            },
            () => {
              this.saveArg();
            }
          );
        }
      })
      .catch(() => {
        this.setState({
          submitState: 0,
          updateState: 0,
          submitTxt: "提交绘图"
        });
      });
  };

  updateImg = () => {
    const { project_id, chartParam, borderLineParam, wordParam } = this.state;
    if (!this.state.updateState) {
      return false;
    }
    this.setState({
      updateState: 1,
      updateTxt: "更新中..."
    });
    const plot_param = Object.assign(
      {},
      chartParam,
      borderLineParam,
      wordParam
    );
    const params = {};
    params["project_id"] = project_id;
    params["plot_param"] = plot_param;
    if (
      params.plot_param.mask_type == "custom" &&
      params.plot_param.mask == ""
    ) {
      message.warning("图表形状为自定义状态时，上传的图片不能为空！");
    }
    handleFetchPut("/plottool/wordcloud/", params).then(res => {
      this.setState({
        updateState: 2,
        updateTxt: "更新绘图"
      });
      if (res.data.code === 2000) {
        message.success("更新成功");
        const download_obj = { png: "", pdf: "", table: "", svg: "" };
        download_obj["pdf"] = res.data.plot_data.pdf.down_url;
        download_obj["png"] = res.data.plot_data.png.down_url;
        download_obj["svg"] = res.data.plot_data.svg.down_url;
        download_obj["table"] = res.data.plot_data.table.down_url;
        this.setState(
          {
            project_path:
              res.data.plot_data.png.preview +
              "?random=" +
              new Date().toUTCString(),
            download_obj: download_obj
          },
          () => {
            this.saveArg();
          }
        );
      } else {
        message.error("更新失败");
      }
    });
  };

  downloadButton = value => {
    window.location.href = this.state.download_obj[value];
  };

  callBackFile = (obj, success) => {
    if (success) {
      this.setState(
        {
          submitState: 0,
          uploadState: true,
          plot_file_path: obj.file_save_path,
          isFontweight: true,
          show_data: obj.show_data.join(""),
          error: "文件上传成功"
        },
        () => {
          this.timeOut = setTimeout(() => {
            this.setState({
              error: "",
              uploadState: false
            });
          }, 3000);
        }
      );
    } else {
      this.setState({
        error: obj.error
      });
    }
  };

  getBase64 = file => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = error => reject(error);
    });
  };

  uploadImage = async file => {
    const chartParam = this.state.chartParam;
    chartParam["mask"] = await this.getBase64(file);
    this.setState({
      imgData: await this.getBase64(file),
      chartParam: chartParam
    });
  };

  deleteIcon = () => {
    const chartParam = this.state.chartParam;
    chartParam["mask"] = "";
    this.setState({
      imgData: "",
      chartParam: chartParam
    });
  };

  render() {
    const {
      tab,
      show_data,
      submitState,
      submitTxt,
      project_path,
      error,
      uploadState,
      plot_file_path,
      isFontweight,
      fileState,
      select,
      chartParam,
      borderLineParam,
      wordParam
    } = this.state;
    const downMenu = (
      <Menu>
        <Menu.Item key="png">
          <a onClick={() => this.downloadButton("png")}>下载 PNG 图片</a>
        </Menu.Item>
        <Menu.Item key="pdf">
          <a onClick={() => this.downloadButton("pdf")}>下载 PDF 文件</a>
        </Menu.Item>
        <Menu.Item key="svg">
          <a onClick={() => this.downloadButton("svg")}>下载 SVG 文件</a>
        </Menu.Item>
        <Menu.Item key="table">
          <a onClick={() => this.downloadButton("table")}>结果表格</a>
        </Menu.Item>
      </Menu>
    );

    const props = {
      name: "avatar",
      showUploadList: false,
      accept: ".jpg,.png",
      customRequest: config => {
        this.uploadImage(config.file);
      }
    };
    return (
      <div className="plot flower-plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              helpTitle="查看帮助"
              title="词云图"
            />
            <div className="plot-content-img-box">
              <div
                style={{
                  width: "20px",
                  position: "absolute",
                  right: "0px",
                  top: "5px"
                }}
              >
                <Dropdown overlay={downMenu} placement="bottomCenter">
                  <Icon
                    type="menu"
                    style={{
                      fontSize: "20px",
                      cursor: "pointer"
                    }}
                  />
                </Dropdown>
              </div>
              <div
                style={{
                  marginTop: "35px",
                  height: "90%",
                  overflow: "auto",
                  textAlign: "center",
                  marginRight: "20px"
                }}
              >
                <Zmage
                  className="zmage-container"
                  style={{ width: "75%" }}
                  src={project_path}
                />
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={this.state.tab} />

            <UploadfileComponentWordImg
              tab={tab}
              downloadUrl={this.state.downloadUrl}
              plot_file_path={plot_file_path}
              showUpload={this.showUpload}
              select={select}
              fileTab={this.fileTab}
              callBackFile={this.callBackFile}
              fileState={fileState}
              uploadState={uploadState}
              error={error}
              submitState={submitState}
              submitTxt={submitTxt}
              submitImg={this.submitImg}
              isFontweight={isFontweight}
              show_data={show_data}
            />

            <AdjustmentContainer tab={this.state.tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={this.state.graphState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.graphState}>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      图表颜色
                    </div>
                    <Select
                      value={chartParam.colormap}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "colormap", "chartParam")
                      }
                    >
                      {WordCloudColorArr.map(item => {
                        return (
                          <OptGroup label={item.name} key={item.group}>
                            {item.children.map(data => {
                              return (
                                <Option key={data.value} value={data.value}>
                                  <div className="select-icon-column">
                                    <IconFontSymbol icon={data.icon} />
                                    <span>{data.name}</span>
                                  </div>
                                </Option>
                              );
                            })}
                          </OptGroup>
                        );
                      })}
                    </Select>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      图表形状
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e =>
                          this.formValueChange(
                            e.target.value,
                            "mask_type",
                            "chartParam"
                          )
                        }
                        value={chartParam.mask_type}
                      >
                        <Radio value="origin">模板</Radio>
                        <Radio value="custom">自定义</Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  <div
                    className="chart-color"
                    style={{ borderBottom: "none", marginTop: 0 }}
                  >
                    <div className="chart-style-item1 new-chart-title"></div>
                    <div className="chart-style-item2">
                      {chartParam.mask_type == "origin" ? (
                        <div className="select-new-container">
                          {this.state.new_origin_mask.map(item => {
                            return (
                              <Popover
                                content={
                                  <div>
                                    <p>{item.name}</p>
                                  </div>
                                }
                                key={item.name}
                                placement="bottom"
                                overlayClassName="selectedIcon-popover"
                              >
                                <span
                                  className="img-container"
                                  style={{
                                    borderColor: item.selected
                                      ? "rgba(83,169,255)"
                                      : "rgba(0, 0, 0, 0.2)"
                                  }}
                                  onClick={() => this.selectClick(item.name)}
                                >
                                  <img src={item.value} />
                                </span>
                              </Popover>
                            );
                          })}
                        </div>
                      ) : (
                        <div>
                          {this.state.imgData == "" ? (
                            <Upload className="add-button" {...props}>
                              <div className="upload-new-container">
                                <div className="button-container">
                                  <IconFont
                                    icon="icon-g_upload"
                                    style={{
                                      width: "16px",
                                      height: "16px",
                                      color: "#53A9FF"
                                    }}
                                  />
                                  <div className="middle-text">
                                    点击上传本地图片
                                  </div>
                                  <div className="bottom-text">
                                    支持 jpg、png ；纯色背景 效果更佳！
                                  </div>
                                </div>
                              </div>
                            </Upload>
                          ) : (
                            <div className="image-new-container">
                              <img src={this.state.imgData} />
                              <div
                                className="mask-new-container"
                                onClick={this.deleteIcon}
                              >
                                <div>
                                  <IconFont
                                    icon="icon-cut"
                                    style={{
                                      width: "16px",
                                      height: "16px",
                                      color: "#ffffff",
                                      marginRight: "5px"
                                    }}
                                  />
                                  移除图片
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    className="color-template-box chart-style"
                    style={{ borderBottom: "none" }}
                  >
                    <div
                      className="color-template"
                      style={{ marginBottom: "0px" }}
                    >
                      <div className="color-template-item1 new-chart-title">
                        背景颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: chartParam.background_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(chartParam.background_color)}
                        </div>
                        <div className="background-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move background-color-colpick"></div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      清晰度
                    </div>
                    <div className="chart-style-item2 new-right-element">
                      <InputNumber
                        value={chartParam.scale}
                        min={0.2}
                        max={5}
                        step={0.1}
                        onChange={e =>
                          this.formValueChange(e, "scale", "chartParam")
                        }
                        placeholder="取值范围[0.2-5]，默认值1"
                        type="number"
                        className="caption-item2"
                        style={{ width: "230px" }}
                      />
                    </div>
                  </div>
                </ItemListContainer>

                <BorderLineSet
                  borderLineState={this.state.borderLineState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.borderLineState}>
                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      粗细
                    </div>
                    <div className="chart-style-item2 new-right-element">
                      <InputNumber
                        value={borderLineParam.contour_width}
                        min={0}
                        max={100}
                        step={1}
                        onChange={e =>
                          this.formValueChange(
                            e,
                            "contour_width",
                            "borderLineParam"
                          )
                        }
                        placeholder="取值范围[0-100]，默认值0"
                        type="number"
                        className="caption-item2"
                        style={{ width: "230px" }}
                      />
                    </div>
                  </div>

                  <div
                    className="color-template-box chart-style"
                    style={{ borderBottom: "none" }}
                  >
                    <div
                      className="color-template"
                      style={{ marginBottom: "0px" }}
                    >
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: borderLineParam.contour_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(borderLineParam.contour_color)}
                        </div>
                        <div className="border-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move border-color-colpick"></div>
                  </div>
                </ItemListContainer>

                <WordSet
                  wordState={this.state.wordState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.wordState}>
                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      字体
                    </div>
                    <Select
                      value={wordParam.font_path}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "font_path", "wordParam")
                      }
                    >
                      {font_list.map((item, index) => {
                        return (
                          <Option key={index} value={item.value}>
                            {item.name}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      最小词字号
                    </div>
                    <div className="chart-style-item2 new-right-element">
                      <InputNumber
                        value={wordParam.min_font_size}
                        min={1}
                        max={20}
                        step={1}
                        onChange={e =>
                          this.formValueChange(e, "min_font_size", "wordParam")
                        }
                        placeholder="取值范围[1-20]，默认值4"
                        type="number"
                        className="caption-item2"
                        style={{ width: "230px" }}
                      />
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      最大词字号
                    </div>
                    <div className="chart-style-item2 new-right-element">
                      <InputNumber
                        value={wordParam.max_font_size}
                        min={60}
                        step={1}
                        onChange={e =>
                          this.formValueChange(e, "max_font_size", "wordParam")
                        }
                        placeholder="取值范围[60,+∞)，默认值100"
                        type="number"
                        className="caption-item2"
                        style={{ width: "230px" }}
                      />
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      词语个数
                    </div>
                    <div className="chart-style-item2 new-right-element">
                      <InputNumber
                        value={wordParam.max_words}
                        onChange={e =>
                          this.formValueChange(e, "max_words", "wordParam")
                        }
                        placeholder="取值范围无限制"
                        type="number"
                        className="caption-item2"
                        style={{ width: "230px" }}
                      />
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      重复词
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e =>
                          this.formValueChange(
                            e.target.value,
                            "repeat",
                            "wordParam"
                          )
                        }
                        value={wordParam.repeat}
                      >
                        <Radio value={true}>允许</Radio>
                        <Radio value={false}>不允许</Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  <div
                    className="chart-style"
                    style={{ borderBottom: "none", paddingBottom: 0 }}
                  >
                    <div className="chart-style-item1 new-chart-title">
                      相对缩放比率
                    </div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <Slider
                        min={0}
                        max={1}
                        step={0.1}
                        value={wordParam.relative_scaling}
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "relative_scaling",
                            "wordParam"
                          )
                        }
                        style={{ width: 230 }}
                      />
                    </div>
                  </div>

                  <div
                    className="chart-style"
                    style={{ borderBottom: "none", paddingTop: 0 }}
                  >
                    <div className="chart-style-item1 new-chart-title"></div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <span>0</span>
                      <Input
                        style={{
                          width: "52px",
                          marginLeft: "80px",
                          marginRight: "82px",
                          textAlign: "center"
                        }}
                        disabled={true}
                        value={wordParam.relative_scaling}
                      />
                      <span>1</span>
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div
                      className="chart-style-item1 new-chart-title"
                      style={{ position: "relative" }}
                    >
                      添加屏蔽词
                      <Tooltip title="所添加词在图形中不显示">
                        <span
                          style={{
                            cursor: "pointer",
                            color: "#cccccc",
                            position: "absolute",
                            right: "0px"
                          }}
                        >
                          <IconFont icon="icon-doubt" />
                        </span>
                      </Tooltip>
                    </div>
                    <div
                      className="chart-style-item2 new-right-element"
                      style={{ display: "flex", alignItems: "center" }}
                    >
                      <Input
                        value={this.state.stopWord}
                        onChange={e =>
                          this.formValueChange(
                            e.target.value,
                            "stopWord",
                            "wordParam"
                          )
                        }
                        className="caption-item2"
                        style={{ width: "200px" }}
                      />
                      <IconFontSymbol
                        icon={"icon-add_group"}
                        style={{
                          marginLeft: "10px",
                          fontSize: "20px",
                          cursor: "pointer"
                        }}
                        onClick={this.addWord}
                      />
                    </div>
                  </div>

                  <div className="key-words-container">
                    {wordParam.stopwords.map(item => {
                      return (
                        <span className="word-detail" key={item}>
                          {item}
                          <span
                            className="close-button"
                            onClick={() => this.deleteButton(item)}
                          >
                            <Icon type="close-circle" theme="filled" />
                          </span>
                        </span>
                      );
                    })}
                  </div>
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
            {this.state.tab === 1 && (
              <UpdateComponent
                updateImg={this.updateImg}
                updateState={this.state.updateState}
                updateTxt={this.state.updateTxt}
              />
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default WordCloudImg;
