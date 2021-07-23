import React, { Component } from "react";
import { Select, Menu, Dropdown, Icon, message, Radio } from "antd";
import FunnelChartMethod from "../../utils/FunelChartMethod";
import * as d3 from "d3";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import ColorMpdalComponent from "../common/plotCommon/ColorModalComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import UploadfileComponentOther from "../common/plotCommon/UploadfileComponentOther";
import { storageFn } from "../../utils/utils";
import {
  colorRgb,
  debounceOther,
  removeColPickMethod,
  dataReorganization,
  fontsize_list,
  font_list,
  getItem,
  setItem,
  removeItem
} from "../../utils/tableMethods";
import {
  coloArr,
  valueArr,
  SelectPlotType
} from "../common/analysisCommon/FormComponent";
import { IconFontSymbol } from "../common/IconFontComponent";
import {
  AdjustmentContainer,
  ItemListContainer
} from "../common/plotCommon/AdjustmentContainer";
import { ChartSet, NumberSet, TagSet } from "../common/plotCommon/SetComponent";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import { getShowTableResponse, getShowTable } from "../../utils/getShowTable";
import $ from "jquery";
import "../../style/barplot";
import "../../style/InteStripBarplot";

const { Option } = Select;

class InteFunnelPlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      downloadUrl: "",
      project_id: "",
      tab: 0,
      plot_file_path: "",
      select: false,
      error: "",
      cloudFile: false,
      fileState: 0,
      submitState: 0,
      uploadState: false,
      columns: [],
      data: [],
      submitTxt: "提交绘图",
      isFontweight: false,
      graphState: false,
      xaxisState: false,
      tagState: false,
      chartParam: {
        color_name: "first_color",
        style: "3d",
        percentage: "first",
        percent: true
      },
      xaxisParam: {
        number_color: "#ffffff",
        number_size: 14,
        number_font: "Arial",
        format: false
      },
      tagParam: {
        label_color: "#000000",
        label_size: 15,
        label_font: "Arial"
      },
      width: 0,
      height: 0,
      plot_data: {},
      category_color: [],
      modalVisible: false,
      chartOpen: false,
      imageTypeArr: [
        {
          icon: "icon-g_2d_funnel_1",
          selectIcon: "icon-g_2d_funnel",
          name: "2d",
          value: "2d"
        },
        {
          icon: "icon-g_3d_funnel",
          selectIcon: "icon-a-3d_funnel",
          name: "3d",
          value: "3d"
        },
        {
          icon: "icon-flat_1",
          selectIcon: "icon-flat1",
          name: "flat",
          value: "flat"
        }
      ]
    };
    this.timeOut = null;
  }

  componentDidMount() {
    window.addEventListener("resize", this.resizeChange);
    if (getItem("InteFunnelPlot")) {
      this.setState(
        {
          ...getItem("InteFunnelPlot")
        },
        () => {
          this.resizeChange();
        }
      );
    } else {
      if (this.props.location.state) {
        let project_id = this.props.location.state.project_id;
        this.previewData(project_id);
      } else {
        this.sampleFn();
      }
    }
  }

  previewData = project_id => {
    let { chartParam, xaxisParam, tagParam } = this.state;
    let param = {
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      tagParam: tagParam
    };
    handleFetchPostJson("/plottool/common_result/", {
      project_id: project_id
    }).then(res => {
      if (res.data.code === 2000) {
        let data_file = res.data.data_file,
          param_data = res.data.param_data,
          plot_data = res.data.plot_data.plot_data;
        for (let key in param_data) {
          let value = param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param["chartParam"][key] = value;
          }
        }
        for (let key in param_data) {
          let value = param_data[key];
          if (xaxisParam.hasOwnProperty(key)) {
            param["xaxisParam"][key] = value;
          }
        }
        for (let key in param_data) {
          let value = param_data[key];
          if (tagParam.hasOwnProperty(key)) {
            param["tagParam"][key] = value;
          }
        }
        let data = dataReorganization(data_file.show_data);
        this.setState(
          {
            ...param,
            submitState: 1,
            project_id: project_id,
            plot_file_path: data_file.path,
            data: data.data,
            columns: data.columns,
            tab: 1,
            chartOpen: true,
            plot_data: plot_data,
            isFontweight: true,
            project_id: project_id
          },
          () => {
            this.resizeChange("color_name");
          }
        );
      } else {
        message.warning(res.data.message);
      }
    });
  };

  resizeChange = name => {
    const resize_node = document.getElementById("plot-content-img-box");
    const { plot_data, chartParam, category_color } = this.state;
    if (resize_node) {
      const { clientWidth, clientHeight } = resize_node;
      if (clientWidth != null && clientHeight != null) {
        let category_color1 = [];
        if (category_color.length == 0 || name == "color_name") {
          plot_data.forEach((item, index) => {
            let obj = {};
            obj["color"] = valueArr[chartParam.color_name][index];
            obj["name"] = item.stage;
            if (index == 0) {
              obj["selected"] = true;
            } else {
              obj["selected"] = false;
            }
            category_color1.push(obj);
          });
          this.setState(
            {
              category_color: category_color1,
              resetColor: true
            },
            () => {
              this.state.resetColor = false;
            }
          );
        }

        this.setState(
          {
            width: clientWidth * 0.95,
            height: clientHeight * 0.9
          },
          () => {
            this.createChart();
          }
        );
      }
    }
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
    getShowTableResponse(path).then(res => {
      let obj = getShowTable(res);
      this.setState(
        {
          ...obj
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
    });
  };

  componentWillUnmount() {
    removeColPickMethod();
    removeItem("InteFunnelPlot");
    clearTimeout(this.timeOut);
  }

  createChart = () => {
    const {
      width,
      height,
      chartParam,
      xaxisParam,
      tagParam,
      category_color,
      plot_data
    } = this.state;
    const colors = [];
    category_color.forEach(item => {
      colors.push(item.color);
    });
    d3.selectAll(".InteFunnelChart").select("svg").remove();
    const svg = d3
      .select(".InteFunnelChart")
      .append("svg")
      .attr("id", "funnelChart")
      .attr("width", width)
      .attr("height", height);

    const chart = new FunnelChartMethod(svg);
    chart
      .size([width, height - 20])
      .options({
        palette: colors,
        style: chartParam.style,
        showPercentage: chartParam.percent,
        percentage: chartParam.percentage,
        number_color: xaxisParam.number_color,
        number_size: xaxisParam.number_size,
        number_font: xaxisParam.number_font,
        format: xaxisParam.format,
        label_color: tagParam.label_color,
        label_size: tagParam.label_size,
        label_font: tagParam.label_font
      })
      .data(plot_data)
      .render();
  };

  showUpload = () => {
    this.setState({
      select: !this.state.select,
      error: ""
    });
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

  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  diagramFn = name => {
    const { graphState, xaxisState, tagState, chartOpen } = this.state;
    if (!storageFn("token") || !chartOpen) return;
    this.colorSelectWrap();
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
      case "tag":
        this.setState({
          tagState: !tagState
        });
        break;
    }
  };

  formValueChange = (value, name, param) => {
    const { chartParam, xaxisParam, tagParam } = this.state;
    if (param == "chartParam") {
      chartParam[name] = value;
      if (name == "color_name") {
        this.resizeChange("color_name");
      } else {
        this.createChart();
      }
    } else if (param == "xaxisParam") {
      xaxisParam[name] = value;
      this.createChart();
    } else {
      tagParam[name] = value;
      this.createChart();
    }
    this.setState({
      chartParam: chartParam,
      xaxisParam: xaxisParam,
      tagParam: tagParam
    });
    this.updateFn();
  };

  colorSelectWrap = () => {
    const { xaxisParam, tagParam } = this.state;
    this.colorSelect(xaxisParam, "number_color", ".number-text-color");
    this.colorSelect(tagParam, "label_color", ".tag-text-color");
  };

  colorSelect = (param, key, val) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      livePreview: true,
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        this.forceUpdate();
        this.createChart();
        this.updateFn();
        $(val).colpickHide();
      }
    });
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
      submitState: 2,
      submitTxt: "绘图中..."
    });

    handleFetchPostJson("/plottool/common_plot/", this.paramsFn()).then(res => {
      if (res.data.code === 2000) {
        this.setState(
          {
            submitState: 1,
            submitTxt: "提交绘图",
            tab: 1,
            chartOpen: true,
            project_id: res.data.project_id,
            plot_data: res.data.plot_data.plot_data
          },
          () => {
            this.saveArg();
            this.resizeChange("color_name");
          }
        );
      } else {
        this.setState({
          submitState: 0,
          submitTxt: "提交绘图"
        });
        message.error(res.data.message);
      }
    });
  };

  updateFn = debounceOther(() => {
    const { chartParam, xaxisParam, tagParam, project_id } = this.state;
    let params = {};
    params["project_id"] = project_id;
    let plot_param = Object.assign({}, chartParam, xaxisParam, tagParam);
    params["plot_param"] = plot_param;
    handleFetchPut("/plottool/common_plot/", params).then(res => {
      if (res.data.code === 2000) {
        this.setState(
          {
            project_id: res.data.project_id,
            submitState: 1,
            tab: 1
          },
          () => {
            this.saveArg();
          }
        );
      } else {
        message.error(res.data.message);
      }
    });
  });

  sampleFn = isFontweight => {
    handleFetchGet("/plottool/common_sample/?plot_type=InteFunnelPlot").then(
      res => {
        if (res.data.code === 2000) {
          const plot_data = res.data.json.plot_data;
          const data = res.data.data;
          const dataSource = dataReorganization(
            data.show_data.length > 51
              ? data.show_data.slice(0, 51)
              : data.show_data
          );
          this.setState(
            {
              plot_file_path: data.data_path,
              downloadUrl: data.data_path,
              isFontweight: isFontweight,
              columns: dataSource.columns,
              data: dataSource.data,
              error: "",
              submitState: 0,
              plot_data: plot_data
            },
            () => {
              this.resizeChange("color_name");
            }
          );
        } else {
          this.setState({
            downloadUrl: "",
            error: (res && res.data && res.data.message) || "示例文件出错啦"
          });
        }
      }
    );
  };

  paramsFn = () => {
    const { chartParam, xaxisParam, tagParam, plot_file_path } = this.state;
    const plot_param = Object.assign({}, chartParam, xaxisParam, tagParam);
    let params = {};
    params["data_file"] = plot_file_path;
    params["plot_param"] = plot_param;
    params["plot_name"] = "InteFunnelPlot";
    return params;
  };

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      chartParam: stateValue.chartParam,
      xaxisParam: stateValue.xaxisParam,
      tagParam: stateValue.tagParam,
      data: stateValue.data,
      columns: stateValue.columns,
      fileState: stateValue.fileState,
      submitState: stateValue.submitState,
      project_id: stateValue.project_id,
      plot_data: stateValue.plot_data,
      plot_file_path: stateValue.plot_file_path,
      tab: stateValue.tab,
      chartOpen: stateValue.chartOpen
    };
    setItem("InteFunnelPlot", plotparams);
  };

  downloadButton = value => {
    const { width, height } = this.state;
    const svg = document.querySelector("#funnelChart");
    const xml = new XMLSerializer().serializeToString(svg);
    handleFetchPostJson("transformer/svg", {
      source: xml,
      prefix: "漏斗图",
      type: value,
      size: [width, height]
    }).then(res => {
      window.location.href = res.data.file_url;
    });
  };

  callBackFile = (obj, success) => {
    if (success) {
      const dataSource = dataReorganization(
        obj.show_data.length > 51 ? obj.show_data.slice(0, 51) : obj.show_data
      );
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
      this.setState({
        error: obj.error
      });
    }
  };

  modalContent = () => {
    this.setState({
      modalVisible: true
    });
  };

  handleCancel = category_color => {
    this.setState({
      modalVisible: false,
      category_color: category_color
    });
  };

  handleOk = category_color => {
    this.setState(
      {
        modalVisible: false,
        category_color: category_color
      },
      () => {
        this.resizeChange();
      }
    );
  };

  render() {
    const {
      tab,
      plot_file_path,
      select,
      error,
      fileState,
      uploadState,
      columns,
      data,
      submitState,
      submitTxt,
      isFontweight,
      chartParam,
      xaxisParam,
      tagParam,
      category_color,
      modalVisible,
      chartOpen,
      graphState,
      xaxisState,
      tagState
    } = this.state;

    const downMenu = (
      <Menu>
        <Menu.Item key="png">
          <a onClick={() => this.downloadButton("png")}>下载 PNG 图片</a>
        </Menu.Item>
        <Menu.Item key="jpg">
          <a onClick={() => this.downloadButton("jpg")}>下载 JPEG 图片</a>
        </Menu.Item>
        <Menu.Item key="pdf">
          <a onClick={() => this.downloadButton("pdf")}>下载 PDF 文件</a>
        </Menu.Item>
        <Menu.Item key="svg">
          <a onClick={() => this.downloadButton("svg")}>下载 SVG 文件</a>
        </Menu.Item>
      </Menu>
    );

    return (
      <div className="plot bar-plot">
        <ColorMpdalComponent
          {...{
            modalVisible: modalVisible,
            handleCancel: this.handleCancel,
            handleOk: this.handleOk,
            category_color: category_color,
            coloArr: coloArr,
            valueArr: valueArr,
            color_name: chartParam.color_name,
            formValueChange: this.formValueChange,
            reset: this.state.resetColor
          }}
        />
        <div className="plot-content">
          <div className="plot-content-item1" style={{ position: "relative" }}>
            <div
              className="menu-down-container"
              style={{ right: "60px", top: "100px" }}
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
            <CloudTitleComponent
              helpBool={true}
              title="交互漏斗图"
              helpTitle="查看帮助"
            />

            <div
              className="plot-content-img-box"
              id="plot-content-img-box"
              style={{
                position: "relative",
                marginTop: "20px"
              }}
            >
              <div className="plot-content-img-download">
                <div
                  className="InteFunnelChart"
                  style={{ marginTop: "30px" }}
                ></div>
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <UploadfileComponentOther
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
              columns={columns}
              data={data}
              submitState={submitState}
              submitTxt={submitTxt}
              submitImg={this.submitImg}
              isFontweight={isFontweight}
            />

            <AdjustmentContainer tab={tab}>
              <ul className="tab-right-ul">
                <ChartSet
                  graphState={graphState}
                  diagramFn={this.diagramFn}
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={graphState}>
                  <div className="chart-color" style={{ borderBottom: "none" }}>
                    <div className="chart-color-item1 new-chart-title">
                      图表颜色
                    </div>
                    <Select
                      value={chartParam.color_name}
                      className="chart-color-select new-right-element"
                      onChange={value =>
                        this.formValueChange(value, "color_name", "chartParam")
                      }
                    >
                      {coloArr.map((item, index) => {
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
                    <IconFontSymbol
                      icon={"icon-add_group"}
                      style={{
                        marginLeft: "10px",
                        fontSize: "20px",
                        cursor: "pointer"
                      }}
                      onClick={this.modalContent}
                    />
                  </div>

                  <div
                    className="chart-type"
                    style={{ paddingBottom: "0", borderBottom: "none" }}
                  >
                    <div className="chart-type-item1 new-chart-title">
                      图表类型
                    </div>
                    <SelectPlotType
                      imageTypeArr={this.state.imageTypeArr}
                      selectIconMethod={value =>
                        this.formValueChange(value, "style", "chartParam")
                      }
                      value={chartParam.style}
                    />
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      统计方法
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e =>
                          this.formValueChange(
                            e.target.value,
                            "percentage",
                            "chartParam"
                          )
                        }
                        value={chartParam.percentage}
                      >
                        <Radio value="previous">相对比值</Radio>
                        <Radio value="first">初始比值</Radio>
                      </Radio.Group>
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      百分比数值
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e =>
                          this.formValueChange(
                            e.target.value,
                            "percent",
                            "chartParam"
                          )
                        }
                        value={chartParam.percent}
                      >
                        <Radio value={true}>展示</Radio>
                        <Radio value={false}>不展示</Radio>
                      </Radio.Group>
                    </div>
                  </div>
                </ItemListContainer>

                <NumberSet
                  xaxisState={xaxisState}
                  diagramFn={this.diagramFn}
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={xaxisState}>
                  <div className="third-title"></div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={xaxisParam.number_font}
                      onChange={value =>
                        this.formValueChange(value, "number_font", "xaxisParam")
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={xaxisParam.number_size}
                      onChange={value =>
                        this.formValueChange(value, "number_size", "xaxisParam")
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
                    <div
                      className="color-template"
                      style={{ marginBottom: "15px" }}
                    >
                      <div className="color-template-item1 new-chart-title">
                        颜色
                      </div>
                      <div className="color-template-item2 new-right-element-color">
                        <div
                          style={{ background: xaxisParam.number_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(xaxisParam.number_color)}
                        </div>
                        <div className="number-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="chart-style" style={{ borderBottom: "none" }}>
                    <div className="chart-style-item1 new-chart-title">
                      格式化
                    </div>
                    <div className="chart-style-item2">
                      <Radio.Group
                        onChange={e =>
                          this.formValueChange(
                            e.target.value,
                            "format",
                            "xaxisParam"
                          )
                        }
                        value={xaxisParam.format}
                      >
                        <Radio value={true}>是</Radio>
                        <Radio value={false}>否</Radio>
                      </Radio.Group>
                    </div>
                  </div>
                </ItemListContainer>

                <TagSet
                  tagState={tagState}
                  diagramFn={this.diagramFn}
                  chartOpen={chartOpen}
                />
                <ItemListContainer tips={tagState}>
                  <div className="third-title"></div>
                  <div className="family">
                    <div className="family-item1 new-chart-title">字体</div>
                    <Select
                      value={tagParam.label_font}
                      onChange={value =>
                        this.formValueChange(value, "label_font", "tagParam")
                      }
                      className="family-item2 new-family-item2"
                    >
                      {font_list.map(item => (
                        <Option key={item.value} value={item.value}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>

                    <Select
                      value={tagParam.label_size}
                      onChange={value =>
                        this.formValueChange(value, "label_size", "tagParam")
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
                          style={{ background: tagParam.label_color }}
                          className="color-template-bg"
                        ></div>
                        <div className="color-template-val">
                          {colorRgb(tagParam.label_color)}
                        </div>
                        <div className="tag-text-color color-template-icon">
                          <img
                            src={require("../../image/color_template.png")}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </ItemListContainer>
              </ul>
            </AdjustmentContainer>
          </div>
        </div>
      </div>
    );
  }
}

export default InteFunnelPlot;
