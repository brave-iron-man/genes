import React, { Component } from "react";
import { Select, message, Icon, Input, Popover, Upload, Tooltip } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ReconstructionUploadTextareaComponent from "../common/plotCommon/ReconstructionUploadTextareaComponent";
import {
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer
} from "../common/plotCommon/AdjustmentContainer";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import {
  WordCloudColorArr,
  ColorColpickComponent,
  ChartSelectPlot,
  ChartInputNumberPlot,
  ChartRadioComponent,
  ChartSliderInputPlot,
  getTokenFn,
  downloadImgTableArr
} from "../common/analysisCommon/FormComponent";
import { getUrlParam } from "../../utils/commonMethod";
import { IconFontSymbol, IconFont } from "../common/IconFontComponent";
import {
  removeColPickMethod,
  setItem,
  getItem,
  removeItem
} from "../../utils/tableMethods";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import Zmage from "react-zmage";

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
      updateTxt: "更新绘图",
      tab: 0,
      submitState: 0,
      updateState: 0,
      project_path: "",
      plot_file_path: "",
      activeKey: [],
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
        max_font_size: 80,
        max_words: 50,
        repeat: false,
        relative_scaling: 0,
        stopwords: []
      },
      stopWord: "",
      new_origin_mask: [],
      imgData: "",
      chartOpen: false
    };
  }

  componentDidMount() {
    if (getItem("WordCloudImg")) {
      this.setState({
        ...getItem("WordCloudImg"),
        updateState: 2
      });
    } else {
      let project_id = getUrlParam("project_id");
      if (project_id) {
        this.previewData(project_id);
      } else {
        this.sampleFn();
      }
    }
  }

  previewData = project_id => {
    let { chartParam, borderLineParam, wordParam } = this.state;
    let param = {
      chartParam: chartParam,
      borderLineParam: borderLineParam,
      wordParam: wordParam
    };
    handleFetchGet(`${cloudApi.WordCloud}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let resource = res.data;
        let plot_file_path = resource.data_file.path;
        let project_path = resource.plot_data.png.preview;
        const download_obj = {};
        for (let key in resource.plot_data) {
          download_obj[key] = resource.plot_data[key].down_url;
        }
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
          for (let items in param) {
            if (param[items].hasOwnProperty(key)) {
              param[items][key] = value;
            }
          }
        }

        this.setState(
          {
            ...param,
            show_data: resource.data_file.show_data.join(""),
            new_origin_mask: new_origin_mask,
            plot_file_path: plot_file_path,
            project_path: project_path + "?random=" + new Date().toUTCString(),
            download_obj: download_obj,
            submitState: 1,
            updateState: 2,
            tab: 1,
            chartOpen: true,
            project_id: project_id,
            imgData: resource.param_data.mask
          },
          () => {
            this.saveArg();
          }
        );
      }
    });
  };

  componentWillUnmount() {
    removeColPickMethod();
    removeItem("WordCloudImg");
  }

  dataMethod = arr => {
    let new_origin_mask = [];
    for (let key in arr) {
      let obj = {};
      obj.name = key;
      obj.value = arr[key];
      new_origin_mask.push(obj);
    }
    new_origin_mask.forEach((item, index) => {
      if (index == 0) {
        item.selected = true;
      } else {
        item.selected = false;
      }
    });
    return new_origin_mask;
  };

  sampleFn = () => {
    handleFetchGet(cloudApi.WordCloud).then(res => {
      if (res.data.code === 2000) {
        const data = res.data;
        const download_obj = {};
        for (let key in data.output_demo) {
          download_obj[key] = data.output_demo[key].down_url;
        }
        const origin_mask = data.origin_mask;
        let new_origin_mask = this.dataMethod(origin_mask);
        this.state.chartParam.mask = new_origin_mask[0].name;

        this.setState({
          plot_file_path: data.input_demo.path,
          show_data: data.input_demo.show_data.join(""),
          submitState: 0,
          project_path:
            data.output_demo.png.preview +
            "?random=" +
            new Date().toUTCString(),
          download_obj: download_obj,
          new_origin_mask: new_origin_mask
        });
      }
    });
  };

  tabFn = index => {
    this.setState({
      tab: index
    });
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
    chartParam.mask = value;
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
    const { chartParam, borderLineParam } = this.state;
    this.colorSelect(chartParam, "background_color", ".background-color");
    this.colorSelect(borderLineParam, "contour_color", ".border-color");
  };

  colorSelect = (param, key, val) => {
    $(val).colpick({
      layout: "rgbhex",
      color: param[key],
      onSubmit: (...args) => {
        param[key] = "#" + args[1];
        this.forceUpdate();
        $(val).colpickHide();
      }
    });
  };

  paramsFn = submit => {
    const params = {};
    const {
      chartParam,
      borderLineParam,
      wordParam,
      plot_file_path,
      project_id
    } = this.state;
    params.plot_param = Object.assign(
      {},
      chartParam,
      borderLineParam,
      wordParam
    );
    if (submit) {
      params.data_file = plot_file_path;
    } else {
      params.project_id = project_id;
    }
    return params;
  };

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      plot_file_path: stateValue.plot_file_path,
      chartParam: stateValue.chartParam,
      borderLineParam: stateValue.borderLineParam,
      wordParam: stateValue.wordParam,
      project_id: stateValue.project_id,
      data: stateValue.data,
      columns: stateValue.columns,
      submitState: stateValue.submitState,
      project_path: stateValue.project_path,
      download_obj: stateValue.download_obj,
      new_origin_mask: stateValue.new_origin_mask,
      imgData: stateValue.imgData,
      show_data: stateValue.show_data,
      tab: stateValue.tab,
      chartOpen: stateValue.chartOpen
    };
    setItem("WordCloudImg", plotparams);
  };

  submitImg = () => {
    let params = this.paramsFn(true);
    if (
      params.plot_param.mask_type == "custom" &&
      params.plot_param.mask == ""
    ) {
      message.warning("图表形状为自定义状态时，上传的图片不能为空！");
    }
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.WordCloud, params)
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
          const download_obj = {};
          for (let key in res.data.plot_data) {
            download_obj[key] = res.data.plot_data[key].down_url;
          }
          this.setState(
            {
              project_path:
                res.data.plot_data.png.preview +
                "?random=" +
                new Date().toUTCString(),
              tab: 1,
              submitState: 1,
              updateState: 2,
              chartOpen: true,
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
          updateState: 0
        });
      });
  };

  updateImg = () => {
    if (!this.state.updateState) {
      return false;
    }
    this.setState({
      updateState: 1,
      updateTxt: "更新中..."
    });
    let params = this.paramsFn(false);
    if (
      params.plot_param.mask_type == "custom" &&
      params.plot_param.mask == ""
    ) {
      message.warning("图表形状为自定义状态时，上传的图片不能为空！");
    }
    handleFetchPut(cloudApi.WordCloud, params).then(res => {
      this.setState({
        updateState: 2,
        updateTxt: "更新绘图"
      });
      if (res.data.code === 2000) {
        message.success("更新成功");
        const download_obj = {};
        for (let key in res.data.plot_data) {
          download_obj[key] = res.data.plot_data[key].down_url;
        }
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
    chartParam.mask = await this.getBase64(file);
    this.setState({
      imgData: await this.getBase64(file),
      chartParam: chartParam
    });
  };

  deleteIcon = () => {
    const chartParam = this.state.chartParam;
    chartParam.mask = "";
    this.setState({
      imgData: "",
      chartParam: chartParam
    });
  };

  callBackFile = (obj, type) => {
    if (type == obj) {
      this.sampleFn();
    } else {
      this.setState({
        submitState: 0,
        show_data: obj.show_data,
        plot_file_path: obj.file_save_path
      });
    }
  };

  collapseChange = value => {
    this.setState(
      {
        activeKey: value
      },
      () => {
        this.colorSelectWrap();
      }
    );
  };

  render() {
    const {
      tab,
      show_data,
      submitState,
      project_path,
      plot_file_path,
      chartParam,
      borderLineParam,
      wordParam,
      chartOpen,
      activeKey,
      updateState,
      updateTxt
    } = this.state;
    const panelState = getTokenFn() !== null && chartOpen ? false : true;

    const props = {
      name: "avatar",
      showUploadList: false,
      accept: ".jpg,.png",
      customRequest: config => {
        this.uploadImage(config.file);
      }
    };
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              downloadState={true}
              downloadArr={downloadImgTableArr}
              downloadButton={this.downloadButton}
            />
            <div className="plot-content-img-box">
              <div
                style={{
                  marginTop: "35px",
                  height: "90%",
                  overflow: "auto",
                  textAlign: "center"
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
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <ReconstructionUploadTextareaComponent
              tab={tab}
              plot_file_path={plot_file_path}
              show_data={show_data}
              callBackFile={this.callBackFile}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            />

            <AdjustmentContainer tab={tab}>
              <CollapseContainer
                {...{
                  collapseChange: this.collapseChange,
                  activeKey: activeKey
                }}
              >
                {PanelContainer(
                  "图表设置",
                  "chartParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <div className="chart-color cancel-border-bottom chart-common-plot">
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
                    <ChartRadioComponent
                      {...{
                        name: "mask_type",
                        param: chartParam,
                        param_name: "chartParam",
                        element_name: "图表形状",
                        radioArr: [
                          { name: "模板", value: "origin" },
                          { name: "自定义", value: "custom" }
                        ],
                        formValueChange: this.formValueChange
                      }}
                    />
                    <div
                      className="chart-color cancel-border-bottom"
                      style={{ marginTop: 20 }}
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
                    <ColorColpickComponent
                      {...{
                        classType: "background-color",
                        colpick_color: chartParam.background_color,
                        title: "背景颜色",
                        style: { marginTop: 0 }
                      }}
                    />
                    <ChartInputNumberPlot
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "scale",
                        min: 0.2,
                        max: 5,
                        step: 0.1,
                        element_name: "清晰度",
                        placeholder: "取值范围[0.2-5]，默认值1",
                        formValueChange: this.formValueChange
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "边界线设置",
                  "borderLineParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartInputNumberPlot
                      {...{
                        param: borderLineParam,
                        param_name: "borderLineParam",
                        name: "contour_width",
                        min: 0,
                        max: 100,
                        step: 1,
                        element_name: "粗细",
                        placeholder: "取值范围[0-100]，默认值0",
                        formValueChange: this.formValueChange
                      }}
                    />
                    <ColorColpickComponent
                      {...{
                        classType: "border-color",
                        colpick_color: borderLineParam.contour_color,
                        isChart: true
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "边界线设置",
                  "borderLineParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartSelectPlot
                      {...{
                        param: wordParam,
                        param_name: "wordParam",
                        name: "font_path",
                        element_name: "字体",
                        selectArr: font_list,
                        formValueChange: this.formValueChange
                      }}
                    />
                    <ChartInputNumberPlot
                      {...{
                        param: wordParam,
                        param_name: "wordParam",
                        name: "min_font_size",
                        min: 0,
                        max: 20,
                        step: 1,
                        element_name: "最小词字号",
                        placeholder: "取值范围[1-20]，默认值4",
                        formValueChange: this.formValueChange
                      }}
                    />
                    <ChartInputNumberPlot
                      {...{
                        param: wordParam,
                        param_name: "wordParam",
                        name: "max_font_size",
                        min: 60,
                        step: 1,
                        element_name: "最大词字号",
                        placeholder: "取值范围[60,+∞)，默认值100",
                        formValueChange: this.formValueChange
                      }}
                    />
                    <ChartInputNumberPlot
                      {...{
                        param: wordParam,
                        param_name: "wordParam",
                        name: "max_words",
                        element_name: "词语个数",
                        placeholder: "取值范围无限制",
                        formValueChange: this.formValueChange
                      }}
                    />
                    <ChartRadioComponent
                      {...{
                        name: "repeat",
                        param: wordParam,
                        param_name: "wordParam",
                        element_name: "重复词",
                        radioArr: [
                          { name: "允许", value: true },
                          { name: "不允许", value: false }
                        ],
                        formValueChange: this.formValueChange
                      }}
                    />
                    <ChartSliderInputPlot
                      {...{
                        param: wordParam,
                        param_name: "wordParam",
                        name: "relative_scaling",
                        element_name: "相对缩放比率",
                        formValueChange: this.formValueChange,
                        min: 0,
                        max: 1,
                        step: 0.1
                      }}
                    />
                    <div className="chart-style cancel-border-bottom chart-common-plot">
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
                  </PanelList>
                )}
              </CollapseContainer>
            </AdjustmentContainer>
            {tab === 1 && (
              <UpdateComponent
                updateImg={this.updateImg}
                updateState={updateState}
                updateTxt={updateTxt}
              />
            )}
          </div>
        </div>
      </div>
    );
  }
}

export default WordCloudImg;
