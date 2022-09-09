import React, { Component } from "react";
import { message, Checkbox } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ReconstructionUploadComponent from "../common/plotCommon/ReconstructionUploadComponent";
import {
  AdjustmentListContainer,
  CommonSetList
} from "../common/plotCommon/AdjustmentContainer";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import {
  coloArr,
  getTokenFn,
  ColorColpickComponent,
  ChartColorSelect,
  ChartSelectPlot,
  ChartInputNumberPlot,
  downloadImgNoSvgArr,
  ChartRadioComponent
} from "../common/analysisCommon/FormComponent";
import {
  removeColPickMethod,
  setItem,
  getItem,
  removeItem,
  dataReorganization
} from "../../utils/tableMethods";
import {
  handleFetchPostJson,
  handleFetchGet,
  handleFetchPut
} from "../../request/request";
import cloudApi from "../../fetch/newCloudPlot";
import $ from "jquery";
import Zmage from "react-zmage";

const CheckboxGroup = Checkbox.Group;

class GoCircos extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      project_id: "",
      updateTxt: "更新绘图",
      tab: 1,
      submitState: 0,
      updateState: 0,
      project_path: "",
      columns: [],
      data: [],
      plot_file_path: "",
      download_obj: {},
      chartState: true,
      tagState: true,
      tableState: true,
      chartParam: {
        type: "topn",
        up_color: "#06A6F9",
        down_color: "#07CFA5",
        topn: 10,
        color_name: "first_color",
        inside_r: 1.5
      },
      tagParam: {
        font_size: "6",
        style: "normal"
      },
      tableParam: {
        show_table: true,
        lengend_pos: "bottom",
        title_size: 5,
        tag_size: 4
      },
      chartOpen: true,
      indeterminate: false,
      checkedList: [],
      checkAll: false,
      plainOptions: ["Go:001", "Go:002", "Go:003"]
    };
  }

  componentDidMount() {
    if (getItem("GoCircos")) {
      this.setState({
        ...getItem("GoCircos")
      });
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
    let { chartParam, tagParam, tableParam } = this.state;
    let param = {
      chartParam: chartParam,
      tagParam: tagParam,
      tableParam: tableParam
    };
    handleFetchGet(`${cloudApi.StaticVolcano}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let resource = res.data;
        let plot_file_path = resource.infile.data_path;
        let table = dataReorganization(resource.infile.show_data);
        let project_path = resource.plot_data.png.preview;
        const download_obj = { png: "", pdf: "" };
        download_obj.pdf = resource.plot_data.pdf.down_url;
        download_obj.png = resource.plot_data.png.down_url;
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (chartParam.hasOwnProperty(key)) {
            param.chartParam[key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (tagParam.hasOwnProperty(key)) {
            param.tagParam[key] = value;
          }
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          if (tableParam.hasOwnProperty(key)) {
            param.tableParam[key] = value;
          }
        }

        this.setState(
          {
            ...param,
            plot_file_path: plot_file_path,
            project_path: project_path + "?random=" + new Date().toUTCString(),
            submitState: 1,
            updateState: 2,
            tab: 1,
            columns: table.columns,
            data: table.data,
            download_obj: download_obj,
            chartOpen: true,
            project_id: project_id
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
    removeItem("GoCircos");
  }

  sampleFn = () => {
    // handleFetchGet(cloudApi.StaticVolcano).then(res => {
    //   if (res.data.code === 2000) {
    //     const data = res.data;
    //     const dataSource = dataReorganization(data.spec_data.show_data);
    //     const download_obj = { png: "", pdf: "" };
    //     download_obj.pdf = data.sample_data.pdf.down_url;
    //     download_obj.png = data.sample_data.png.down_url;
    //     this.setState({
    //       plot_file_path: data.spec_data.data_path,
    //       submitState: 0,
    //       columns: dataSource.columns,
    //       data: dataSource.data,
    //       download_obj: download_obj,
    //       project_path:
    //         data.sample_data.png.preview + "?random=" + new Date().toUTCString()
    //     });
    //   }
    // });
  };

  tabFn = index => {
    this.setState({
      tab: index
    });
  };

  diagramFn = name => {
    if (!getTokenFn() || !this.state.chartOpen) {
      return false;
    }
    this.colorSelectWrap();
    this.setState({
      [name]: !this.state[name]
    });
  };

  formValueChange = (value, name, param) => {
    this.state[param][name] = value;
    this.forceUpdate();
  };

  colorSelectWrap = () => {
    const { chartParam } = this.state;
    this.colorSelect(chartParam, "up_color", ".up-color");
    this.colorSelect(chartParam, "down_color", ".down-color");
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
    const { chartParam, tagParam, tableParam, plot_file_path, project_id } =
      this.state;
    params.plot_param = Object.assign({}, chartParam, tagParam, tableParam);
    if (submit) {
      params.infile = plot_file_path;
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
      tagParam: stateValue.tagParam,
      tableParam: stateValue.tableParam,
      project_id: stateValue.project_id,
      data: stateValue.data,
      columns: stateValue.columns,
      submitState: stateValue.submitState,
      updateState: stateValue.updateState,
      project_path: stateValue.project_path,
      download_obj: stateValue.download_obj,
      tab: stateValue.tab,
      chartOpen: stateValue.chartOpen
    };
    setItem("GoCircos", plotparams);
  };

  submitImg = () => {
    let params = this.paramsFn(true);
    return false;
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.StaticVolcano, params)
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            submitState: 0,
            updateState: 0
          });
          message.warning(res.data.message);
        } else {
          message.success("绘图成功");
          const download_obj = { png: "", pdf: "" };
          download_obj.pdf = res.data.plot_data.pdf.down_url;
          download_obj.png = res.data.plot_data.png.down_url;
          this.setState(
            {
              project_path:
                res.data.plot_data.png.preview +
                "?random=" +
                new Date().toUTCString(),
              tab: 1,
              chartOpen: true,
              submitState: 1,
              updateState: 2,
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
    return false;
    let params = this.paramsFn(false);
    this.setState({
      updateState: 1,
      updateTxt: "更新中..."
    });
    handleFetchPut(cloudApi.StaticVolcano, params).then(res => {
      this.setState({
        updateState: 2,
        updateTxt: "更新绘图"
      });
      if (res.data.code === 2000) {
        message.success("更新成功");
        const download_obj = { png: "", pdf: "" };
        download_obj.pdf = res.data.plot_data.pdf.down_url;
        download_obj.png = res.data.plot_data.png.down_url;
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

  callBackFile = (obj, type) => {
    if (type == obj) {
      this.sampleFn();
    } else {
      this.setState({
        submitState: 0,
        data: obj.data,
        columns: obj.columns,
        plot_file_path: obj.file_save_path
      });
    }
  };

  onCheckAllChange = e => {
    const { plainOptions } = this.state;
    this.setState({
      checkedList: e.target.checked ? plainOptions : [],
      indeterminate: false,
      checkAll: e.target.checked
    });
  };

  onChange = checkedList => {
    const { plainOptions } = this.state;
    this.setState({
      checkedList,
      indeterminate:
        !!checkedList.length && checkedList.length < plainOptions.length,
      checkAll: checkedList.length === plainOptions.length
    });
  };

  render() {
    const {
      tab,
      submitState,
      project_path,
      plot_file_path,
      columns,
      data,
      chartParam,
      tagParam,
      tableParam,
      chartOpen,
      chartState,
      tableState,
      tagState,
      updateState,
      updateTxt,
      indeterminate,
      checkAll,
      plainOptions,
      checkedList
    } = this.state;

    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              downloadState={true}
              downloadArr={downloadImgNoSvgArr}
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
                  style={{ width: "80%" }}
                  src={project_path}
                />
              </div>
            </div>
          </div>

          <div className="plot-content-item2">
            <ChartTitleComponent tabFn={this.tabFn} tab={tab} />

            <ReconstructionUploadComponent
              tab={tab}
              plot_file_path={plot_file_path}
              callBackFile={this.callBackFile}
              columns={columns}
              data={data}
              submitState={submitState}
              submitImg={this.submitImg}
              args={this.props.args}
            />
            <AdjustmentListContainer tab={tab}>
              <CommonSetList
                {...{
                  commonState: chartState,
                  diagramFn: () => {
                    this.diagramFn("chartState");
                  },
                  chartOpen: chartOpen,
                  name: "图表设置"
                }}
              >
                <div
                  style={{
                    fontSize: "14px",
                    fontWeight: 500,
                    marginTop: "20px"
                  }}
                >
                  扇形设置
                </div>

                <ChartRadioComponent
                  {...{
                    param_name: "chartParam",
                    param: chartParam,
                    name: "type",
                    element_name: "GO Term",
                    formValueChange: this.formValueChange,
                    radioArr: [
                      { name: "topn", value: "topn" },
                      { name: "自定义", value: "" }
                    ]
                  }}
                />

                {chartParam.type == "topn" ? (
                  <ChartInputNumberPlot
                    {...{
                      param: chartParam,
                      param_name: "chartParam",
                      name: "topn",
                      element_name: "",
                      formValueChange: this.formValueChange,
                      placeholder: "默认值10，取值范围[2,20]"
                    }}
                  />
                ) : (
                  <div>
                    <div
                      className="chart-color cancel-border-bottom"
                      style={{ marginTop: "20px" }}
                    >
                      <div className="chart-style-item1 new-chart-title"></div>
                      <Checkbox
                        indeterminate={indeterminate}
                        onChange={value => this.onCheckAllChange(value)}
                        checked={checkAll}
                      >
                        全部
                      </Checkbox>
                    </div>
                    <div
                      className="chart-style-item2-container"
                      style={{ marginLeft: "93px", width: "227px" }}
                    >
                      <CheckboxGroup
                        options={plainOptions}
                        value={checkedList}
                        onChange={value => this.onChange(value)}
                      />
                    </div>
                  </div>
                )}

                <div
                  style={{
                    fontSize: "14px",
                    fontWeight: 500,
                    marginTop: "30px"
                  }}
                >
                  散点图设置
                </div>

                <ColorColpickComponent
                  {...{
                    classType: "up-color",
                    colpick_color: chartParam.up_color,
                    title: "上调基因"
                  }}
                />
                <ColorColpickComponent
                  {...{
                    classType: "down-color",
                    colpick_color: chartParam.down_color,
                    title: "下调基因"
                  }}
                />

                <div
                  style={{
                    fontSize: "14px",
                    fontWeight: 500,
                    marginTop: "30px"
                  }}
                >
                  柱状图设置
                </div>
                <ChartColorSelect
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "color_name",
                    element_name: "颜色",
                    formValueChange: this.formValueChange,
                    selectList: coloArr
                  }}
                />
                <ChartInputNumberPlot
                  {...{
                    param: chartParam,
                    param_name: "chartParam",
                    name: "inside_r",
                    element_name: "内半径",
                    formValueChange: this.formValueChange,
                    placeholder: "默认值1.5，取值范围[1,5]"
                  }}
                />
              </CommonSetList>
              <CommonSetList
                {...{
                  commonState: tagState,
                  diagramFn: () => {
                    this.diagramFn("tagState");
                  },
                  chartOpen: chartOpen,
                  name: "外圈标签设置"
                }}
              >
                <ChartInputNumberPlot
                  {...{
                    param: tagParam,
                    param_name: "tagParam",
                    name: "font_size",
                    element_name: "字号",
                    formValueChange: this.formValueChange,
                    placeholder: "默认值6，取值范围[1,20]"
                  }}
                />
                <ChartRadioComponent
                  {...{
                    param_name: "tagParam",
                    param: tagParam,
                    name: "style",
                    element_name: "样式",
                    formValueChange: this.formValueChange,
                    radioArr: [
                      { name: "标准", value: "normal" },
                      { name: "加粗", value: "weight" },
                      { name: "斜体", value: "italics" }
                    ]
                  }}
                />
              </CommonSetList>
              <CommonSetList
                {...{
                  commonState: tableState,
                  diagramFn: () => {
                    this.diagramFn("tableState");
                  },
                  chartOpen: chartOpen,
                  name: "表格设置"
                }}
              >
                <ChartRadioComponent
                  {...{
                    param_name: "tableParam",
                    param: tableParam,
                    name: "show_table",
                    element_name: "展示表格",
                    formValueChange: this.formValueChange,
                    radioArr: [
                      { name: "是", value: true },
                      { name: "否", value: false }
                    ]
                  }}
                />
                <div
                  style={{
                    fontSize: "14px",
                    fontWeight: 500,
                    marginTop: "30px"
                  }}
                >
                  图例设置
                </div>
                <ChartSelectPlot
                  {...{
                    param: tableParam,
                    param_name: "tableParam",
                    name: "lengend_pos",
                    selectArr: [
                      { name: "上", value: "top" },
                      { name: "下", value: "bottom" },
                      { name: "左", value: "left" },
                      { name: "右", value: "right" }
                    ],
                    element_name: "位置",
                    formValueChange: this.formValueChange
                  }}
                />
                <ChartInputNumberPlot
                  {...{
                    param: tableParam,
                    param_name: "tableParam",
                    name: "title_size",
                    element_name: "标题字号",
                    formValueChange: this.formValueChange,
                    placeholder: "默认值5，取值范围[1,20]"
                  }}
                />
                <ChartInputNumberPlot
                  {...{
                    param: tableParam,
                    param_name: "tableParam",
                    name: "tag_size",
                    element_name: "标签字号",
                    formValueChange: this.formValueChange,
                    placeholder: "默认值4，取值范围[1,20]"
                  }}
                />
              </CommonSetList>
            </AdjustmentListContainer>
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

export default GoCircos;
