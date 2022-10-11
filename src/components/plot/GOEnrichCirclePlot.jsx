import React, { Component } from "react";
import { message, Checkbox } from "antd";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import { CloudTitleComponent } from "../common/plotCommon/PlotComponent";
import ReconstructionMultipleUploadComponent from "../common/plotCommon/ReconstructionMultipleUploadComponent";
import {
  CollapseContainer,
  AdjustmentContainer,
  PanelList,
  PanelContainer
} from "../common/plotCommon/AdjustmentContainer";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import {
  heatMapcoloArr,
  getTokenFn,
  ColorColpickComponent,
  ChartColorSelect,
  ChartSelectPlot,
  ChartInputNumberPlot,
  downloadImgArr,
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

class GOEnrichCirclePlot extends Component {
  constructor(...props) {
    super(...props);
    this.state = {
      project_id: "",
      updateTxt: "更新绘图",
      tab: 0,
      submitState: 0,
      updateState: 0,
      project_path: "",
      columns: [],
      data: [],
      columns2: [],
      data2: [],
      plot_file_path: "",
      plot_file_path2: "",
      download_obj: {},
      activeKey: [],
      chartParam: {
        type: "topn",
        up_col: "#86D48F",
        down_col: "#F9D9FF",
        nsub: 10,
        color_name: "second_color",
        radius: 1.5
      },
      tagParam: {
        label_size: 6,
        label_fontface: "plain"
      },
      tableParam: {
        table_legend: true,
        legend_pos: "bottom",
        legend_title_size: 5,
        legend_text_size: 4
      },
      chartOpen: false,
      indeterminate: false,
      checkedList: [],
      checkAll: false,
      plainOptions: []
    };
  }

  componentDidMount() {
    if (getItem("GOEnrichCirclePlot")) {
      this.setState({
        ...getItem("GOEnrichCirclePlot")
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
    handleFetchGet(`${cloudApi.GOEnrichCirclePlot}/${project_id}`).then(res => {
      if (res.data.code === 2000) {
        let resource = res.data;
        let plot_file_path = resource.enrich_data.data_path;
        let plot_file_path2 = resource.gene_data.data_path;
        let table = dataReorganization(resource.enrich_data.show_data);
        let table2 = dataReorganization(resource.gene_data.show_data);
        let project_path = resource.plot_data.png.preview;
        const download_obj = {};
        for (let key in resource.plot_data) {
          download_obj[key] = resource.plot_data[key].down_url;
        }
        for (let key in resource.param_data) {
          let value = resource.param_data[key];
          for (let items in param) {
            if (param[items].hasOwnProperty(key)) {
              param[items][key] = value;
            }
          }
        }
        if (
          Object.prototype.toString.call(resource.param_data.nsub) ===
          "[object Array]"
        ) {
          param.chartParam.type = "other";
          this.setState({
            indeterminate: true,
            checkAll:
              resource.param_data.nsub.length ==
              resource.param_data.go_ids.length
                ? true
                : false,
            checkedList: resource.param_data.nsub
          });
        } else {
          param.chartParam.type = "topn";
        }

        for (let key in color_backup) {
          if (resource.param_data.zsc_col == color_backup[key]) {
            param.chartParam.color_name = key;
          }
        }

        this.setState(
          {
            ...param,
            plot_file_path: plot_file_path,
            plot_file_path2: plot_file_path2,
            project_path: project_path + "?random=" + new Date().toUTCString(),
            submitState: 1,
            updateState: 2,
            tab: 1,
            columns: table.columns,
            data: table.data,
            columns2: table2.columns,
            data2: table2.data,
            download_obj: download_obj,
            chartOpen: true,
            project_id: project_id,
            plainOptions: resource.param_data.go_ids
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
    removeItem("GOEnrichCirclePlot");
  }

  sampleFn = () => {
    handleFetchGet(cloudApi.GOEnrichCirclePlot).then(res => {
      if (res.data.code === 2000) {
        const data = res.data;
        const dataSource = dataReorganization(data.enrich_data.show_data);
        const dataSource2 = dataReorganization(data.gene_data.show_data);
        const download_obj = {};
        for (let key in data.sample_data) {
          download_obj[key] = data.sample_data[key].down_url;
        }
        this.setState({
          plot_file_path: data.enrich_data.data_path,
          plot_file_path2: data.gene_data.data_path,
          submitState: 0,
          columns: dataSource.columns,
          data: dataSource.data,
          columns2: dataSource2.columns,
          data2: dataSource2.data,
          download_obj: download_obj,
          plainOptions: data.go_ids,
          project_path:
            data.sample_data.png.preview + "?random=" + new Date().toUTCString()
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
    this.state[param][name] = value;
    this.forceUpdate();
  };

  colorSelectWrap = () => {
    const { chartParam } = this.state;
    this.colorSelect(chartParam, "up_col", ".up-color");
    this.colorSelect(chartParam, "down_col", ".down-color");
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
      tagParam,
      tableParam,
      plot_file_path,
      plot_file_path2,
      project_id,
      checkedList,
      plainOptions
    } = this.state;
    const chartSet = {
      radius: chartParam.radius,
      up_col: chartParam.up_col,
      down_col: chartParam.down_col,
      zsc_col: color_backup[chartParam.color_name]
    };
    chartSet.nsub = chartParam.type == "topn" ? chartParam.nsub : checkedList;
    params.plot_param = Object.assign({}, chartSet, tagParam, tableParam, {
      go_ids: plainOptions
    });
    if (submit) {
      params.enrich_data = plot_file_path;
      params.gene_data = plot_file_path2;
    } else {
      params.project_id = project_id;
    }
    return params;
  };

  saveArg = () => {
    const stateValue = this.state;
    const plotparams = {
      plot_file_path: stateValue.plot_file_path,
      plot_file_path2: stateValue.plot_file_path2,
      chartParam: stateValue.chartParam,
      tagParam: stateValue.tagParam,
      tableParam: stateValue.tableParam,
      project_id: stateValue.project_id,
      data: stateValue.data,
      columns: stateValue.columns,
      data2: stateValue.data2,
      columns2: stateValue.columns2,
      submitState: stateValue.submitState,
      updateState: stateValue.updateState,
      project_path: stateValue.project_path,
      download_obj: stateValue.download_obj,
      tab: stateValue.tab,
      chartOpen: stateValue.chartOpen,
      indeterminate: stateValue.indeterminate,
      checkedList: stateValue.checkedList,
      checkAll: stateValue.checkAll,
      plainOptions: stateValue.plainOptions
    };
    setItem("GOEnrichCirclePlot", plotparams);
  };

  judgmentConditions = params => {
    let tips = false;
    let plot_param = params.plot_param;
    if (plot_param.radius < 1 || plot_param.radius > 5) {
      message.warning("内半径的取值范围为[1,5]");
      tips = true;
    }
    if (plot_param.label_size < 1 || plot_param.label_size > 20) {
      message.warning("外圈标签字号的取值范围为[1,20]");
      tips = true;
    }
    if (plot_param.legend_title_size < 1 || plot_param.legend_title_size > 20) {
      message.warning("图例标题字号的取值范围为[1,20]");
      tips = true;
    }
    if (plot_param.legend_text_size < 1 || plot_param.legend_text_size > 20) {
      message.warning("图例标签字号的取值范围为[1,20]");
      tips = true;
    }
    if (this.state.chartParam.type == "other") {
      if (plot_param.nsub.length < 2) {
        message.warning("自定义条件下基因至少要选择2个");
        tips = true;
      }
      if (plot_param.nsub.length > 20) {
        message.warning("自定义条件下选择的基因不能超过20个");
        tips = true;
      }
    } else {
      if (plot_param.nsub < 2 || plot_param.nsub > 20) {
        message.warning("topn的取值范围为[2,20]");
        tips = true;
      }
    }
    return tips;
  };
  submitImg = () => {
    let params = this.paramsFn(true);
    if (this.judgmentConditions(params)) {
      return false;
    }
    this.setState({
      submitState: 2
    });
    handleFetchPostJson(cloudApi.GOEnrichCirclePlot, params)
      .then(res => {
        if (res.data.code !== 2000) {
          this.setState({
            submitState: 0,
            updateState: 0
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
    let params = this.paramsFn(false);
    if (this.judgmentConditions(params)) {
      return false;
    }
    this.setState({
      updateState: 1,
      updateTxt: "更新中..."
    });
    handleFetchPut(cloudApi.GOEnrichCirclePlot, params).then(res => {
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

  callBackFile = (obj, type, index) => {
    let number = index >= 1 ? index + 1 : "";
    if (type == obj) {
      this.sampleFn();
    } else {
      this.setState({
        submitState: 0,
        [`data${number}`]: obj.data,
        [`columns${number}`]: obj.columns,
        [`plot_file_path${number}`]: obj.file_save_path
      });
    }
  };

  // onCheckAllChange = e => {
  //   const { plainOptions } = this.state;
  //   this.setState({
  //     checkedList: e.target.checked ? plainOptions : [],
  //     indeterminate: false,
  //     checkAll: e.target.checked
  //   });
  // };

  onChange = checkedList => {
    const { plainOptions } = this.state;
    this.setState({
      checkedList,
      indeterminate:
        !!checkedList.length && checkedList.length < plainOptions.length,
      checkAll: checkedList.length === plainOptions.length
    });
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
      submitState,
      project_path,
      plot_file_path,
      plot_file_path2,
      columns,
      data,
      columns2,
      data2,
      chartParam,
      tagParam,
      tableParam,
      chartOpen,
      updateState,
      updateTxt,
      indeterminate,
      checkAll,
      plainOptions,
      checkedList,
      activeKey
    } = this.state;
    const panelState = getTokenFn() !== null && chartOpen ? false : true;
    return (
      <div className="plot">
        <div className="plot-content">
          <div className="plot-content-item1">
            <CloudTitleComponent
              helpBool={true}
              downloadState={true}
              downloadArr={downloadImgArr}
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
            <ReconstructionMultipleUploadComponent
              tab={tab}
              submitState={submitState}
              uploadFileTile={["数据文件", "基因文件"]}
              args={this.props.args}
              submitImg={this.submitImg}
              callBackFile={this.callBackFile}
              plot_file_path={plot_file_path}
              columns={columns}
              data={data}
              plot_file_path2={plot_file_path2}
              columns2={columns2}
              data2={data2}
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
                    <div
                      style={{
                        fontSize: "14px",
                        fontWeight: 600,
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
                          { name: "自定义", value: "other" }
                        ]
                      }}
                    />
                    {chartParam.type == "topn" ? (
                      <ChartInputNumberPlot
                        {...{
                          param: chartParam,
                          param_name: "chartParam",
                          name: "nsub",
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
                          {/* <div className="chart-style-item1 new-chart-title"></div>
                          <Checkbox
                            indeterminate={indeterminate}
                            onChange={value => this.onCheckAllChange(value)}
                            checked={checkAll}
                          >
                            全部
                          </Checkbox> */}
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
                        fontWeight: 600,
                        marginTop: "30px"
                      }}
                    >
                      散点图设置
                    </div>

                    <ColorColpickComponent
                      {...{
                        classType: "up-color",
                        colpick_color: chartParam.up_col,
                        title: "上调基因"
                      }}
                    />
                    <ColorColpickComponent
                      {...{
                        classType: "down-color",
                        colpick_color: chartParam.down_col,
                        title: "下调基因"
                      }}
                    />

                    <div
                      style={{
                        fontSize: "14px",
                        fontWeight: 600,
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
                        selectList: heatMapcoloArr
                      }}
                    />
                    <ChartInputNumberPlot
                      {...{
                        param: chartParam,
                        param_name: "chartParam",
                        name: "radius",
                        element_name: "内半径",
                        formValueChange: this.formValueChange,
                        placeholder: "默认值1.5，取值范围[1,5]"
                      }}
                    />
                  </PanelList>
                )}
                {PanelContainer(
                  "外圈标签设置",
                  "tagParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartInputNumberPlot
                      {...{
                        param: tagParam,
                        param_name: "tagParam",
                        name: "label_size",
                        element_name: "字号",
                        formValueChange: this.formValueChange,
                        placeholder: "默认值6，取值范围[1,20]"
                      }}
                    />
                    <ChartRadioComponent
                      {...{
                        param_name: "tagParam",
                        param: tagParam,
                        name: "label_fontface",
                        element_name: "样式",
                        formValueChange: this.formValueChange,
                        radioArr: [
                          { name: "标准", value: "plain" },
                          { name: "加粗", value: "bold" },
                          { name: "斜体", value: "italic" }
                        ]
                      }}
                    />
                  </PanelList>
                )}

                {PanelContainer(
                  "表格设置",
                  "tableParam",
                  panelState,
                  chartOpen,
                  <PanelList>
                    <ChartRadioComponent
                      {...{
                        param_name: "tableParam",
                        param: tableParam,
                        name: "table_legend",
                        element_name: "展示表格",
                        formValueChange: this.formValueChange,
                        radioArr: [
                          { name: "是", value: true },
                          { name: "否", value: false }
                        ]
                      }}
                    />
                    {tableParam.table_legend == false && (
                      <div>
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
                            name: "legend_pos",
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
                            name: "legend_title_size",
                            element_name: "标题字号",
                            formValueChange: this.formValueChange,
                            placeholder: "默认值5，取值范围[1,20]"
                          }}
                        />
                        <ChartInputNumberPlot
                          {...{
                            param: tableParam,
                            param_name: "tableParam",
                            name: "legend_text_size",
                            element_name: "标签字号",
                            formValueChange: this.formValueChange,
                            placeholder: "默认值4，取值范围[1,20]"
                          }}
                        />
                      </div>
                    )}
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

export default GOEnrichCirclePlot;
