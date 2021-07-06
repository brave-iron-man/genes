import React, { Component } from "react";
import {
  Input,
  Select,
  message,
  Menu,
  Dropdown,
  Icon,
  Switch,
  Slider,
  InputNumber,
  Radio
} from "antd";
import { storageFn, storageDel, colorPrefix } from "../../utils/utils";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileThree from "../common/plotCommon/UploadfileThree";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { heatMapcoloArr } from "../common/analysisCommon/FormComponent";
import { IconFontSymbol, IconFont } from "../common/IconFontComponent";
import {
  ChartSet,
  LegendSet,
  TagSet,
  ParameterSet
} from "../common/plotCommon/SetComponent";
import {
  colorRgb,
  removeColPickMethod,
  dataReorganization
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
const colorsList = heatMapcoloArr;
const plot_arr = [
  { name: "circle", value: "circle", icon: "icon-circle1" },
  { name: "color", value: "color", icon: "icon-heatmap1" },
  { name: "ellipse", value: "ellipse", icon: "icon-oval" },
  { name: "number", value: "number", icon: "icon-number" },
  { name: "pie", value: "pie", icon: "icon-pie" },
  { name: "shade", value: "shade", icon: "icon-shadow" },
  { name: "square", value: "square", icon: "icon-Square" }
];
const correlation_arr = [0.2, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.2];
const color_backup = {
  first_color: "BrBG",
  second_color: "PiYG",
  third_color: "RdBu",
  fourth_color: "bl2rd",
  fifth_color: "gnbu",
  sixth_color: "Gwr",
  seventh_color: "matlablike",
  eighth_color: "Bwr"
};

class CorHeatmap extends Component {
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
      cloudFile2: false,
      error2: "",
      columns2: [],
      data2: [],
      uploadState2: false,
      plot_file_path2: "",
      isFontweight2: false,
      downloadUrl2: "",
      fileState2: 0,
      select2: false,

      graphState: false,
      parameterState: false,
      tagState: false,
      xaxisState: false,
      yaxisState: false,
      legendState: false,
      panelState: false,

      chartParam: {
        color_tip: "eighth_color",
        color: "Bwr",
        visualization_method: "circle"
      },
      parameterParam: {
        cor_method: "spearman",
        pch_star: true,
        sig_level: 0.01,
        pch_cex: 0.5,
        pch_col: "#000000",
        p_m: 0.05,
        r_m: 0.6,
        rm_sp: true,
        num_taxa: 50
      },
      tagParam: {
        tl_col: "#000000",
        tl_cex: 0.8
      },
      legendParam: {
        family: "sans",
        cl_cex: 0.8,
        cl_ratio: 0.1
      }
    };
    this.timeOut = null;
  }

  componentDidMount() {
    this.colorSelectWrap();
    this.setState({
      tab: storageFn("tab") ? Number(storageFn("tab")) : 0
    });
    if (storageFn("CorHeatmap")) {
      const plot = JSON.parse(storageFn("CorHeatmap"));
      this.setState({
        chartParam: plot.chartParam,
        legendParam: plot.legendParam,
        tagParam: plot.tagParam,
        parameterParam: plot.parameterParam,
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
    let { chartParam, parameterParam, legendParam, tagParam } = this.state;
    let param = {
      chartParam: chartParam,
      parameterParam: parameterParam,
      legendParam: legendParam,
      tagParam: tagParam
    };
    handleFetchPostJson("/plottool/corheat_preview/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let resource = res.data;
        let plot_file_path = resource.data_file.path,
          plot_file_path2 = resource.factor_file.path;
        let table = dataReorganization(resource.data_file.show_data),
          table2 = dataReorganization(resource.factor_file.show_data);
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
          if (legendParam.hasOwnProperty(key)) {
            param["legendParam"][key] = value;
          }
          if (parameterParam.hasOwnProperty(key)) {
            param["parameterParam"][key] = value;
          }
          if (tagParam.hasOwnProperty(key)) {
            param["tagParam"][key] = value;
          }
        }

        this.setState(
          {
            ...param,
            isFontweight: true,
            isFontweight2: true,
            plot_file_path: plot_file_path,
            plot_file_path2: plot_file_path2,
            data: table.data,
            columns: table.columns,
            data2: table2.data,
            columns2: table2.columns,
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

    if (this.state.cloudFile2 && this.props.args.path) {
      this.setState(
        {
          cloudFile2: false,
          submitState: 0,
          plot_file_path2: this.props.args.path
        },
        () => {
          this.getCloudData(this.props.args.path, "factor_file");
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
            data2: obj.data,
            columns2: obj.columns,
            error2: "文件上传成功",
            uploadState2: true,
            isFontweight2: true
          },
          () => {
            this.timeOut = setTimeout(() => {
              this.setState({
                uploadState2: false,
                error2: ""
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
    storageDel("CorHeatmap");
    clearTimeout(this.timeOut);
  }

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/corheat_sample/").then(res => {
      if (res.data.code === 2000) {
        const data = res.data.data,
          factor_data = res.data.factor;
        const dataSource = dataReorganization(data.show_data),
          factor_show = dataReorganization(factor_data.show_factor);
        const download_obj = { png: "", pdf: "", table: "" };
        download_obj["pdf"] = res.data.sample_data.pdf.down_url;
        download_obj["png"] = res.data.sample_data.png.down_url;
        download_obj["table"] = res.data.sample_data.table;
        this.setState({
          plot_file_path: data.data_path,
          plot_file_path2: factor_data.factor_path,
          downloadUrl: data.data_path,
          downloadUrl2: factor_data.factor_path,
          isFontweight: isFontweight,
          isFontweight2: isFontweight,
          columns: dataSource.columns,
          data: dataSource.data,
          error: "",
          columns2: factor_show.columns,
          data2: factor_show.data,
          error2: "",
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
          downloadUrl2: "",
          error: (res && res.data && res.data.message) || "示例文件出错啦",
          error2: (res && res.data && res.data.message) || "示例文件出错啦"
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

  fileTab2 = index => {
    if (!storageFn("token") && index !== 3) {
      return false;
    } else if (index === 3) {
      this.sampleFn(true);
    }
    if (index === 2) {
      this.props.args.cloudFile(1);
      this.setState({
        cloudFile2: true
      });
    }
    this.setState({
      fileState2: index,
      select2: false
    });
  };

  showUpload = () => {
    this.setState({
      select: !this.state.select,
      error: ""
    });
  };

  showUpload2 = () => {
    this.setState({
      select2: !this.state.select2,
      error2: ""
    });
  };

  diagramFn = name => {
    if (!storageFn("token")) return false;
    const { graphState, legendState, parameterState, tagState } = this.state;
    switch (name) {
      case "graph":
        this.setState({
          graphState: !graphState
        });
        break;
      case "parameter":
        this.setState({
          parameterState: !parameterState
        });
        break;
      case "legend":
        this.setState({
          legendState: !legendState
        });
        break;
      case "tag":
        this.setState({
          tagState: !tagState
        });
        break;
    }
  };

  formValueChange = (value, name, param) => {
    const { chartParam, legendParam, parameterParam, tagParam } = this.state;
    if (param == "chartParam") {
      if (name == "color_tip") {
        chartParam["color"] = color_backup[value];
      }
      chartParam[name] = value;
    } else if (param == "legendParam") {
      legendParam[name] = value;
    } else if (param == "parameterParam") {
      parameterParam[name] = value;
    } else {
      tagParam[name] = value;
    }
    this.setState({
      chartParam: chartParam,
      legendParam: legendParam,
      tagParam: tagParam,
      parameterParam: parameterParam
    });
  };

  switchChange = (checked, name) => {
    const parameterParam = this.state.parameterParam;
    parameterParam[name] = checked;
    this.setState({
      parameterParam: parameterParam
    });
  };

  radioChangeOther = (e, name) => {
    const { parameterParam } = this.state;
    parameterParam[name] = e.target.value;
    this.setState({
      parameterParam: parameterParam
    });
  };

  transparencyChange = (value, name) => {
    const { parameterParam } = this.state;
    parameterParam[name] = value;
    this.setState({
      parameterParam: parameterParam
    });
  };

  colorSelectWrap = () => {
    this.colorSelect(".sign-color", ".sign-color-colpick");
    this.colorSelect(".tag-color", ".tag-color-colpick");
  };

  fixColor = val => {
    const { parameterParam, tagParam } = this.state;
    if (val == ".sign-color") {
      return colorPrefix(parameterParam.pch_col);
    } else {
      return colorPrefix(tagParam.tl_col);
    }
  };

  colorSelect = (val, el) => {
    const { parameterParam, tagParam } = this.state;
    $(val).colpick({
      layout: "rgbhex",
      color: this.fixColor(val),
      livePreview: true,
      element: el,
      onSubmit: (hsb, hex, rgb, el) => {
        if (val == ".sign-color") {
          parameterParam.pch_col = "#" + hex;
        } else {
          tagParam.tl_col = "#" + hex;
        }
        this.setState({
          tagParam: tagParam,
          parameterParam: parameterParam
        });
        $(el).colpickHide();
      }
    });
  };

  paramsFn = () => {
    const params = {};
    const {
      chartParam,
      legendParam,
      parameterParam,
      tagParam,
      plot_file_path,
      plot_file_path2
    } = this.state;
    let plot_param = Object.assign(
      {},
      chartParam,
      parameterParam,
      legendParam,
      tagParam
    );
    params["data_file"] = plot_file_path;
    params["factor_file"] = plot_file_path2;
    params["plot_param"] = plot_param;
    return params;
  };

  saveArg = () => {
    const {
      data,
      data2,
      columns,
      columns2,
      fileState,
      fileState2,
      graphState,
      tagState,
      parameterState,
      legendState,
      submitState,
      project_path,
      chartParam,
      tagParam,
      parameterParam,
      legendParam,
      plot_file_path,
      plot_file_path2,
      project_id,
      download_obj
    } = this.state;

    var plotparams = {
      submit: {
        plot_file_path: plot_file_path,
        plot_file_path2: plot_file_path2
      },
      chartParam: chartParam,
      legendParam: legendParam,
      tagParam: tagParam,
      parameterParam: parameterParam,
      project_id: project_id,
      other: {
        data: data,
        columns: columns,
        data2: data2,
        columns2: columns2,
        fileState: fileState,
        fileState2: fileState2,
        graphState: graphState,
        tagState: tagState,
        parameterState: parameterState,
        legendState: legendState,
        submitState: submitState,
        project_path: project_path,
        download_obj: download_obj
      }
    };
    storageFn("CorHeatmap", JSON.stringify(plotparams));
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
    handleFetchPostJson("/plottool/corheat/", this.paramsFn())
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
      parameterParam,
      legendParam,
      tagParam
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
      parameterParam,
      legendParam,
      tagParam
    );
    const params = {};
    params["project_id"] = project_id;
    params["plot_param"] = plot_param;
    handleFetchPut("/plottool/corheat/", params).then(res => {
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
            data2: dataSource.data,
            uploadState2: true,
            columns2: dataSource.columns,
            plot_file_path2: obj.file_save_path,
            isFontweight2: true,
            error2: "文件上传成功"
          },
          () => {
            this.timeOut = setTimeout(() => {
              this.setState({
                error2: "",
                uploadState2: false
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
          error2: obj.error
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
      error2,
      columns2,
      data2,
      uploadState2,
      plot_file_path2,
      isFontweight2,
      downloadUrl2,
      fileState2,
      select2,
      chartParam,
      parameterParam,
      tagParam,
      legendParam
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
              title="关联热图"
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
                style={{ marginTop: "35px", height: "90%", overflow: "auto" }}
              >
                <Zmage
                  className="zmage-container"
                  style={{ width: "100%" }}
                  src={project_path}
                />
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
              showUpload2={this.showUpload2}
              fileTab2={this.fileTab2}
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
              plot_file_path2={plot_file_path2}
              downloadUrl2={downloadUrl2}
              select2={select2}
              fileState2={fileState2}
              uploadState2={uploadState2}
              error2={error2}
              columns2={columns2}
              data2={data2}
              isFontweight2={isFontweight2}
              callBackFile={this.callBackFile}
              isNotGroup={true}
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

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      图形样式
                    </div>
                    <Select
                      value={chartParam.visualization_method}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "visualization_method",
                          "chartParam"
                        )
                      }
                    >
                      {plot_arr.map((item, index) => {
                        return (
                          <Option key={index} value={item.value}>
                            <span>
                              <IconFontSymbol
                                icon={item.icon}
                                style={{ fontSize: "14px" }}
                              />
                            </span>
                            <span style={{ marginRight: "10px" }}></span>
                            {item.name}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>
                </ItemListContainer>

                <ParameterSet
                  parameterState={this.state.parameterState}
                  diagramFn={this.diagramFn}
                />

                <ItemListContainer tips={this.state.parameterState}>
                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      相关性算法
                    </div>
                    <Select
                      value={parameterParam.cor_method}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(
                          value,
                          "cor_method",
                          "parameterParam"
                        )
                      }
                    >
                      <Option value="pearson">pearson</Option>
                      <Option value="kendall">kendall</Option>
                      <Option value="spearman">spearman</Option>
                    </Select>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      显示星标
                    </div>
                    <div className="chart-style-item2">
                      <Switch
                        checked={parameterParam.pch_star}
                        onChange={e => this.switchChange(e, "pch_star")}
                      />
                    </div>
                  </div>
                  {parameterParam.pch_star ? (
                    <div
                      className="chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div className="chart-color-item1 new-chart-title">
                        星标水平
                      </div>
                      <Select
                        value={parameterParam.sig_level}
                        className="chart-color-select new-right-element"
                        onChange={value =>
                          this.formValueChange(
                            value,
                            "sig_level",
                            "parameterParam"
                          )
                        }
                      >
                        {[0.001, 0.01, 0.05].map((item, index) => {
                          return (
                            <Option key={index} value={item}>
                              {item}
                            </Option>
                          );
                        })}
                      </Select>
                    </div>
                  ) : null}

                  {parameterParam.pch_star ? (
                    <div>
                      <div
                        className="chart-style"
                        style={{ borderBottom: "none", paddingBottom: 0 }}
                      >
                        <div className="chart-style-item1 new-chart-title">
                          星标大小
                        </div>
                        <div
                          className="chart-style-item2 new-right-element"
                          style={{ display: "flex", alignItems: "center" }}
                        >
                          <IconFont
                            icon="icon-star_small"
                            style={{
                              width: "16px",
                              height: "16px",
                              color: "#cccccc"
                            }}
                          />
                          <Slider
                            min={0}
                            max={2}
                            step={0.1}
                            value={parameterParam.pch_cex}
                            onChange={value =>
                              this.transparencyChange(value, "pch_cex")
                            }
                            style={{
                              width: 180,
                              marginLeft: 10,
                              marginRight: 10,
                              position: "relative",
                              top: 2
                            }}
                          />
                          <IconFont
                            icon="icon-star_big"
                            style={{
                              width: "16px",
                              height: "16px",
                              color: "#cccccc"
                            }}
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
                          <span style={{ marginLeft: "25px" }}>0</span>
                          <Input
                            style={{
                              width: "52px",
                              marginLeft: "55px",
                              marginRight: "55px",
                              textAlign: "center"
                            }}
                            disabled={true}
                            value={parameterParam.pch_cex}
                          />
                          <span>2</span>
                        </div>
                      </div>
                    </div>
                  ) : null}
                  {parameterParam.pch_star ? (
                    <div
                      className="color-template-box chart-style"
                      style={{ borderBottom: "none" }}
                    >
                      <div
                        className="color-template"
                        style={{ marginBottom: "0px" }}
                      >
                        <div className="color-template-item1 new-chart-title">
                          星标颜色
                        </div>
                        <div className="color-template-item2 new-right-element-color">
                          <div
                            style={{ background: parameterParam.pch_col }}
                            className="color-template-bg"
                          ></div>
                          <div className="color-template-val">
                            {colorRgb(parameterParam.pch_col)}
                          </div>
                          <div className="sign-color color-template-icon">
                            <img
                              src={require("../../image/color_template.png")}
                              alt=""
                            />
                          </div>
                        </div>
                      </div>
                      <div className="colpick-move sign-color-colpick"></div>
                    </div>
                  ) : null}

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      p值筛选
                    </div>
                    <Select
                      value={parameterParam.p_m}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "p_m", "parameterParam")
                      }
                    >
                      {[1, 0.05, 0.01, 0.001].map((item, index) => {
                        return (
                          <Option key={index} value={item}>
                            {item}
                          </Option>
                        );
                      })}
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      R值筛选
                    </div>
                    <div className="chart-style-item2 new-right-element">
                      <InputNumber
                        value={parameterParam.r_m}
                        min={0}
                        max={1}
                        step={0.1}
                        onChange={e =>
                          this.formValueChange(e, "r_m", "parameterParam")
                        }
                        placeholder="取值范围[0-1]，默认值0.6"
                        type="number"
                        className="caption-item2"
                        style={{ width: "230px" }}
                      />
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      物种数目
                    </div>
                    <div className="chart-style-item2 new-right-element">
                      <InputNumber
                        value={parameterParam.num_taxa}
                        min={3}
                        step={1}
                        onChange={e =>
                          this.formValueChange(e, "num_taxa", "parameterParam")
                        }
                        placeholder="取值范围≥3，默认值50，整数"
                        type="number"
                        className="caption-item2"
                        style={{ width: "230px" }}
                      />
                    </div>
                  </div>

                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      未鉴定物种
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e => this.radioChangeOther(e, "rm_sp")}
                        value={parameterParam.rm_sp}
                      >
                        <Radio value={true}>删除</Radio>
                        <Radio value={false}>未删除</Radio>
                      </Radio.Group>
                    </div>
                  </div>
                </ItemListContainer>

                <TagSet
                  tagState={this.state.tagState}
                  diagramFn={this.diagramFn}
                />

                <ItemListContainer tips={this.state.tagState}>
                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      字号
                    </div>
                    <Select
                      value={tagParam.tl_cex}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "tl_cex", "tagParam")
                      }
                    >
                      {correlation_arr.map((item, index) => {
                        return (
                          <Option key={index} value={item}>
                            {item}
                          </Option>
                        );
                      })}
                    </Select>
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
                          style={{ background: tagParam.tl_col }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(tagParam.tl_col)}
                        </div>
                        <div className="tag-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                            alt=""
                          />
                        </div>
                      </div>
                    </div>
                    <div className="colpick-move tag-color-colpick"></div>
                  </div>
                </ItemListContainer>

                <LegendSet
                  legendState={this.state.legendState}
                  diagramFn={this.diagramFn}
                />
                <ItemListContainer tips={this.state.legendState}>
                  <div className="third-title">颜色标签</div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      字体
                    </div>
                    <Select
                      value={legendParam.family}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "family", "legendParam")
                      }
                    >
                      <Option value="sans">sans</Option>
                      <Option value="serif">serif</Option>
                      <Option value="mono">mono</Option>
                    </Select>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      字号
                    </div>
                    <div className="chart-style-item2 new-right-element">
                      <InputNumber
                        value={legendParam.cl_cex}
                        min={0}
                        step={0.1}
                        max={2}
                        onChange={e =>
                          this.formValueChange(e, "cl_cex", "legendParam")
                        }
                        placeholder="取值范围[0-1.2]，默认值0.6"
                        type="number"
                        className="caption-item2"
                        style={{ width: "230px" }}
                      />
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      宽度
                    </div>
                    <div className="chart-style-item2 new-right-element">
                      <InputNumber
                        value={legendParam.cl_ratio}
                        min={0}
                        step={0.1}
                        max={1}
                        onChange={e =>
                          this.formValueChange(e, "cl_ratio", "legendParam")
                        }
                        placeholder="取值范围[0.1-0.4]，默认值0.2"
                        type="number"
                        className="caption-item2"
                        style={{ width: "230px" }}
                      />
                    </div>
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

export default CorHeatmap;
