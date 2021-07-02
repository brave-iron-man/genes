import React, { Component } from "react";
import { Input, Select, message, Menu, Dropdown, Icon } from "antd";
import { storageFn, storageDel, colorPrefix } from "../../utils/utils";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileThree from "../common/plotCommon/UploadfileThree";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { coloArr } from "../common/analysisCommon/FormComponent";
import { IconFontSymbol } from "../common/IconFontComponent";
import {
  ChartSet,
  XaxisSet,
  YaxisSet,
  LegendSet,
  PanelSet
} from "../common/plotCommon/SetComponent";
import {
  colorRgb,
  removeColPickMethod,
  dataReorganization,
  font_list_image,
  fontsize_list
} from "../../utils/tableMethods";
import { getShowTableResponse, getShowTable } from "../../utils/getShowTable";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import $ from "jquery";
import Zmage from "react-zmage";
import "../../style/flowerplot";
const { Option } = Select;
const colorsList = coloArr;

const color_backup = {
  first_color: "AAAS",
  second_color: "Lancet",
  third_color: "NEJM",
  fourth_color: "JAMA",
  fifth_color: "report",
  sixth_color: "DEF",
  seventh_color: "NPG"
};

class SignificanceBoxPlot extends Component {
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
      columns: [],
      data: [],
      uploadState: false,
      plot_file_path: "",
      isFontweight: false,
      downloadUrl: "",
      fileState: 0,
      select: false,
      cloudFile3: false,
      error3: "",
      columns3: [],
      data3: [],
      uploadState3: false,
      plot_file_path3: "",
      isFontweight3: false,
      downloadUrl3: "",
      fileState3: 0,
      select3: false,

      graphState: false,
      xaxisState: false,
      yaxisState: false,
      legendState: false,
      panelState: false,

      chartParam: {
        color_tip: "seventh_color",
        color: "NPG"
      },
      xaxisParam: {
        x_text_font: "sans",
        x_text_size: "12",
        x_text_color: "#000000",
        x_text_rotate: "0"
      },
      yaxisParam: {
        y_text_font: "sans",
        y_text_size: "12",
        y_text_color: "#000000",
        y_text_rotate: "0"
      },
      legendParam: {
        legend_title: "",
        legend_title_font: "sans",
        legend_title_size: "12",
        legend_title_color: "#000000",
        legend_text_font: "sans",
        legend_text_size: "12",
        legend_text_color: "#000000"
      },
      panelParam: {
        strip_title_font: "sans",
        strip_title_size: "12",
        strip_title_color: "#000000"
      }
    };
    this.timeOut = null;
  }

  componentDidMount() {
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });
    if (storageFn("SignificanceBoxPlot")) {
      const plot = JSON.parse(storageFn("SignificanceBoxPlot"));
      this.setState({
        chartParam: plot.chartParam,
        xaxisParam: plot.xaxisParam,
        yaxisParam: plot.yaxisParam,
        legendParam: plot.legendParam,
        panelParam: plot.panelParam,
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
    let {
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      panelParam
    } = this.state;
    let param = {
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam,
      panelParam: panelParam
    };
    handleFetchPostJson("/plottool/sigbox_preview/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let resource = res.data;
        let plot_file_path = resource.data_file.path,
          plot_file_path3 = resource.group_file.path;
        let table = dataReorganization(resource.data_file.show_data),
          table3 = dataReorganization(resource.group_file.show_data);
        let project_path = resource.plot_data.png.preview;

        const download_obj = { png: "", pdf: "", table: "" };
        download_obj["pdf"] = resource.plot_data.pdf.down_url;
        download_obj["png"] = resource.plot_data.png.down_url;
        download_obj["table"] = resource.plot_data.table;

        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param["chartParam"][key] = value;
          }
          if (xaxisParam.hasOwnProperty(key)) {
            param["xaxisParam"][key] = value;
          }
          if (yaxisParam.hasOwnProperty(key)) {
            param["yaxisParam"][key] = value;
          }
          if (legendParam.hasOwnProperty(key)) {
            param["legendParam"][key] = value;
          }
          if (panelParam.hasOwnProperty(key)) {
            param["panelParam"][key] = value;
          }
        }

        this.setState(
          {
            ...param,
            isFontweight: true,
            isFontweight3: true,
            plot_file_path: plot_file_path,
            plot_file_path3: plot_file_path3,
            data: table.data,
            columns: table.columns,
            data3: table3.data,
            columns3: table3.columns,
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
          this.getCloudData(this.props.args.path, "data_file");
        }
      );
    }

    if (this.state.cloudFile3 && this.props.args.path) {
      this.setState(
        {
          cloudFile3: false,
          submitState: 0,
          plot_file_path3: this.props.args.path
        },
        () => {
          this.getCloudData(this.props.args.path, "group_file");
        }
      );
    }
  }

  getCloudData = (path, tips) => {
    getShowTableResponse(path).then(res => {
      let obj = getShowTable(res);
      if (tips == "data_file") {
        this.setState(
          {
            data: obj.data,
            columns: obj.columns,
            error: "文件上传成功",
            uploadState: true,
            isFontweight: true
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
        this.setState(
          {
            data3: obj.data,
            columns3: obj.columns,
            error3: "文件上传成功",
            uploadState3: true,
            isFontweight3: true
          },
          () => {
            this.timeOut = setTimeout(() => {
              this.setState({
                uploadState3: false,
                error3: ""
              });
            }, 3000);
          }
        );
      }
    });
  };

  componentWillUnmount() {
    removeColPickMethod();
    storageDel("tab");
    storageDel("SignificanceBoxPlot");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/sigbox_sample/").then(res => {
      if (res.data.code === 2000) {
        const data = res.data.data,
          group_data = res.data.group;
        const dataSource = dataReorganization(data.show_data),
          group_show = dataReorganization(group_data.show_group);

        const download_obj = { png: "", pdf: "", table: "" };
        download_obj["pdf"] = res.data.sample_data.pdf.down_url;
        download_obj["png"] = res.data.sample_data.png.down_url;
        download_obj["table"] = res.data.sample_data.table;

        this.setState({
          plot_file_path: data.data_path,
          plot_file_path3: group_data.group_path,
          downloadUrl: data.data_path,
          downloadUrl3: group_data.group_path,
          isFontweight: isFontweight,
          isFontweight3: isFontweight,
          columns: dataSource.columns,
          data: dataSource.data,
          error: "",
          columns3: group_show.columns,
          data3: group_show.data,
          error3: "",
          submitState: 0,
          project_path:
            res.data.sample_data.png.preview +
            "?random=" +
            new Date().toUTCString(),
          download_obj: download_obj
        });
      } else {
        this.setState({
          downloadUrl: "",
          downloadUrl3: "",
          error: (res && res.data && res.data.message) || "示例文件出错啦",
          error3: (res && res.data && res.data.message) || "示例文件出错啦"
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

  fileTab3 = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn(true);
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile3: true
      });
    }
    this.setState({
      fileState3: index,
      select3: false
    });
  };

  showUpload = () => {
    this.setState({
      select: !this.state.select,
      error: ""
    });
  };

  showUpload3 = () => {
    this.setState({
      select3: !this.state.select3,
      error3: ""
    });
  };

  diagramFn = name => {
    if (!storageFn("token")) return false;
    const {
      graphState,
      xaxisState,
      yaxisState,
      legendState,
      panelState
    } = this.state;
    switch (name) {
      case "graph":
        this.setState({
          graphState: !graphState
        });
        break;
      case "xaxis":
        this.setState({
          xaxisState: !xaxisState
        });
        break;
      case "yaxis":
        this.setState({
          yaxisState: !yaxisState
        });
        break;
      case "legend":
        this.setState({
          legendState: !legendState
        });
        break;
      case "panel":
        this.setState({
          panelState: !panelState
        });
        break;
    }
  };

  formValueChange = (value, name, param) => {
    const {
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      panelParam
    } = this.state;
    if (param == "chartParam") {
      if (name == "color_tip") {
        chartParam["color"] = color_backup[value];
      }
      chartParam[name] = value;
    } else if (param == "xaxisParam") {
      xaxisParam[name] = value;
    } else if (param == "yaxisParam") {
      yaxisParam[name] = value;
    } else if (param == "legendParam") {
      legendParam[name] = value;
    } else {
      panelParam[name] = value;
    }
    this.setState({
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam,
      panelParam: panelParam
    });
  };

  colorSelectWrap = () => {
    this.colorSelect(".legend-color", ".legend-color-colpick");
    this.colorSelect(".xaxis-text-color", ".xaxis-text-color-colpick");
    this.colorSelect(".yaxis-text-color", ".yaxis-text-color-colpick");
    this.colorSelect(".legend-text-color", ".legend-text-color-colpick");
    this.colorSelect(".panel-text-color", ".panel-text-color-colpick");
  };

  fixColor = val => {
    const { xaxisParam, yaxisParam, legendParam, panelParam } = this.state;
    if (val == ".legend-color") {
      return colorPrefix(legendParam.legend_title_color);
    } else if (val == ".xaxis-text-color") {
      return colorPrefix(xaxisParam.x_text_color);
    } else if (val == ".yaxis-text-color") {
      return colorPrefix(yaxisParam.y_text_color);
    } else if (val == ".legend-text-color") {
      return colorPrefix(legendParam.legend_text_color);
    } else {
      return colorPrefix(panelParam.panel_text_color);
    }
  };

  colorSelect = (val, el) => {
    const { xaxisParam, yaxisParam, legendParam, panelParam } = this.state;
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        if (val == ".legend-color") {
          legendParam.legend_title_color = "#" + hex;
        } else if (val == ".xaxis-text-color") {
          xaxisParam.x_text_color = "#" + hex;
        } else if (val == ".yaxis-text-color") {
          yaxisParam.y_text_color = "#" + hex;
        } else if (val == ".legend-text-color") {
          legendParam.legend_text_color = "#" + hex;
        } else {
          panelParam.strip_title_color = "#" + hex;
        }
        this.setState({
          xaxisParam: xaxisParam,
          yaxisParam: yaxisParam,
          legendParam: legendParam,
          panelParam: panelParam
        });
        $(el).colpickHide();
      }
    });
  };

  paramsFn = () => {
    const params = {};
    const {
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      panelParam,
      plot_file_path,
      plot_file_path3
    } = this.state;
    let plot_param = Object.assign(
      {},
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      panelParam
    );
    params["data_file"] = plot_file_path;
    params["group_file"] = plot_file_path3;
    params["plot_param"] = plot_param;
    return params;
  };

  saveArg = () => {
    const {
      data,
      data3,
      columns,
      columns3,
      fileState,
      fileState3,
      graphState,
      xaxisState,
      yaxisState,
      legendState,
      panelState,
      submitState,
      project_path,
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      panelParam,
      plot_file_path,
      plot_file_path3,
      project_id,
      download_obj
    } = this.state;

    var plotparams = {
      submit: {
        plot_file_path: plot_file_path,
        plot_file_path3: plot_file_path3
      },
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      yaxisParam: yaxisParam,
      legendParam: legendParam,
      panelParam: panelParam,
      project_id: project_id,
      other: {
        data: data,
        columns: columns,
        data3: data3,
        columns3: columns3,
        fileState: fileState,
        fileState3: fileState3,
        graphState: graphState,
        xaxisState: xaxisState,
        yaxisState: yaxisState,
        legendState: legendState,
        panelState: panelState,
        submitState: submitState,
        project_path: project_path,
        download_obj: download_obj
      }
    };
    storageFn("SignificanceBoxPlot", JSON.stringify(plotparams));
  };

  submitImg = () => {
    if (!storageFn("token")) {
      this.props.args.showPopup(1);
      return false;
    }
    if (this.state.submitState !== 0) {
      return false;
    }
    this.setState({
      submitState: 1,
      submitTxt: "绘图中..."
    });
    handleFetchPostJson("/plottool/sigbox/", this.paramsFn())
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
          const download_obj = { png: "", pdf: "", table: "" };
          download_obj["pdf"] = res.data.plot_data.pdf.down_url;
          download_obj["png"] = res.data.plot_data.png.down_url;
          download_obj["table"] = res.data.plot_data.table;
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
    const {
      project_id,
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      panelParam
    } = this.state;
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
      xaxisParam,
      yaxisParam,
      legendParam,
      panelParam
    );
    const params = {};
    params["project_id"] = project_id;
    params["plot_param"] = plot_param;
    handleFetchPut("/plottool/sigbox/", params).then(res => {
      this.setState({
        updateState: 2,
        updateTxt: "更新绘图"
      });
      if (res.data.code === 2000) {
        message.success("更新成功");
        const download_obj = { png: "", pdf: "", table: "" };
        download_obj["pdf"] = res.data.plot_data.pdf.down_url;
        download_obj["png"] = res.data.plot_data.png.down_url;
        download_obj["table"] = res.data.plot_data.table;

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

  callBackFile = (obj, success, type) => {
    if (success) {
      const dataSource = dataReorganization(obj.show_data);
      if (type == "first_props") {
        this.setState(
          {
            submitState: 0,
            data: dataSource.data,
            uploadState: true,
            columns: dataSource.columns,
            plot_file_path: obj.file_save_path,
            isFontweight: true,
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
        this.setState(
          {
            submitState: 0,
            data3: dataSource.data,
            uploadState3: true,
            columns3: dataSource.columns,
            plot_file_path3: obj.file_save_path,
            isFontweight3: true,
            error3: "文件上传成功"
          },
          () => {
            this.timeOut = setTimeout(() => {
              this.setState({
                error3: "",
                uploadState3: false
              });
            }, 3000);
          }
        );
      }
    } else {
      if (type == "first_props") {
        this.setState({
          error: obj.error
        });
      } else {
        this.setState({
          error3: obj.error
        });
      }
    }
  };

  render() {
    const {
      tab,
      submitState,
      submitTxt,
      project_path,
      error,
      columns,
      data,
      uploadState,
      plot_file_path,
      isFontweight,
      downloadUrl,
      fileState,
      select,
      error3,
      columns3,
      data3,
      uploadState3,
      plot_file_path3,
      isFontweight3,
      downloadUrl3,
      fileState3,
      select3,
      chartParam,
      xaxisParam,
      yaxisParam,
      legendParam,
      panelParam
    } = this.state;
    const downMenu = (
      <Menu>
        <Menu.Item key="png">
          <a onClick={() => this.downloadButton("png")}>下载 PNG 图片</a>
        </Menu.Item>
        <Menu.Item key="pdf">
          <a onClick={() => this.downloadButton("pdf")}>下载 PDF 文件</a>
        </Menu.Item>
        <Menu.Item key="table">
          <a onClick={() => this.downloadButton("table")}>结果表格</a>
        </Menu.Item>
      </Menu>
    );
    return (
      <div className="plot flower-plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              helpTitle="查看帮助"
              title="差异检验箱线图"
            />
            <div className="plot-content-img-box">
              <div className="plot-content-img-download">
                <Zmage className="zmage-container" src={project_path} />
              </div>

              <div className="menu-down-container menu-down-container-other">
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
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={this.state.tab} />

            <UploadfileThree
              tab={tab}
              submitState={submitState}
              submitTxt={submitTxt}
              /**/
              showUpload={this.showUpload}
              fileTab={this.fileTab}
              showUpload3={this.showUpload3}
              fileTab3={this.fileTab3}
              submitImg={this.submitImg}
              /**/
              plot_file_path={plot_file_path}
              downloadUrl={downloadUrl}
              select={select}
              fileState={fileState}
              uploadState={uploadState}
              error={error}
              columns={columns}
              data={data}
              isFontweight={isFontweight}
              plot_file_path3={plot_file_path3}
              downloadUrl3={downloadUrl3}
              select3={select3}
              fileState3={fileState3}
              uploadState3={uploadState3}
              error3={error3}
              columns3={columns3}
              data3={data3}
              isFontweight3={isFontweight3}
              callBackFile={this.callBackFile}
              isNotFactor={true}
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
                      value={chartParam.color_tip}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "color_tip", "chartParam")
                      }
                    >
                      {colorsList.map((item, index) => {
                        return (
                          <Option key={index} value={item.value}>
                            <div className="select-icon-column">
                              <IconFontSymbol icon={item.icon} />
                              <span>{item.name}</span>
                            </div>
                          </Option>
                        );
                      })}
                    </Select>
                  </div>
                </ItemListContainer>

                <XaxisSet
                  xaxisState={this.state.xaxisState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.xaxisState}>
                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={xaxisParam.x_text_font}
                      onChange={value =>
                        this.formValueChange(value, "x_text_font", "xaxisParam")
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list_image.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={xaxisParam.x_text_size}
                      onChange={value =>
                        this.formValueChange(value, "x_text_size", "xaxisParam")
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: xaxisParam.x_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisParam.x_text_color)}
                        </div>
                        <div className="xaxis-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move xaxis-text-color-colpick"></div>
                  </div>

                  <div className="family">
                    <div className="family-item1 new-chart-title">角度</div>
                    <Select
                      value={xaxisParam.x_text_rotate}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "x_text_rotate",
                          "xaxisParam"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {["0", "30", "45", "60", "90"].map(item => (
                        <Option key={item} value={item}>
                          {item}
                        </Option>
                      ))}
                    </Select>
                  </div>
                </ItemListContainer>

                <YaxisSet
                  yaxisState={this.state.yaxisState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.yaxisState}>
                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={yaxisParam.y_text_font}
                      onChange={value =>
                        this.formValueChange(value, "y_text_font", "yaxisParam")
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list_image.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={yaxisParam.y_text_size}
                      onChange={value =>
                        this.formValueChange(value, "y_text_size", "yaxisParam")
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: yaxisParam.y_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(yaxisParam.y_text_color)}
                        </div>
                        <div className="yaxis-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  yaxis-text-color-colpick"></div>
                  </div>

                  <div className="family">
                    <div className="family-item1 new-chart-title">角度</div>
                    <Select
                      value={yaxisParam.y_text_rotate}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "y_text_rotate",
                          "yaxisParam"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {["0", "30", "45", "60", "90"].map(item => (
                        <Option key={item} value={item}>
                          {item}
                        </Option>
                      ))}
                    </Select>
                  </div>
                </ItemListContainer>

                <LegendSet
                  legendState={this.state.legendState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.legendState}>
                  <div className="third-title">文本样式</div>
                  <div className="caption">
                    <div className="caption-item1 new-chart-title">标题</div>
                    <Input
                      value={legendParam.legend_title}
                      onChange={e =>
                        this.formValueChange(
                          e.target.value,
                          "legend_title",
                          "legendParam"
                        )
                      }
                      className="caption-item2 new-right-element"
                    />
                  </div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={legendParam.legend_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_title_font",
                          "legendParam"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list_image.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={legendParam.legend_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_title_size",
                          "legendParam"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: legendParam.legend_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(legendParam.legend_title_color)}
                        </div>
                        <div className="legend-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  legend-color-colpick"></div>
                  </div>

                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={legendParam.legend_text_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_text_font",
                          "legendParam"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list_image.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={legendParam.legend_text_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "legend_text_size",
                          "legendParam"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: legendParam.legend_text_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(legendParam.legend_text_color)}
                        </div>
                        <div className="legend-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move colpick-move-resize  legend-text-color-colpick"></div>
                  </div>
                </ItemListContainer>

                <PanelSet
                  panelState={this.state.panelState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.panelState}>
                  <div className="third-title">标签样式</div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={panelParam.strip_title_font}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "strip_title_font",
                          "panelParam"
                        )
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list_image.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={panelParam.strip_title_size}
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "strip_title_size",
                          "panelParam"
                        )
                      }
                      className="size-item2 new-size-item2"
                    >
                      {fontsize_list.map(val => (
                        <Option key={val} value={val}>
                          {val}
                        </Option>
                      ))}
                    </Select>
                  </div>

                  <div className="color-template-box">
                    <div className="color-template">
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: panelParam.strip_title_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(panelParam.strip_title_color)}
                        </div>
                        <div className="panel-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move panel-text-color-colpick"></div>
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

export default SignificanceBoxPlot;
