import React, { Component } from "react";
import { Collapse, Icon, message, Spin } from "antd";
import Zmage from "react-zmage";
import UpdateComponent from "../common/plotCommon/UpdateComponent";

import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
   handleFetchGet,
   handleFetchPut,
   handleFetchPostJson
} from "../../request/request";
import { storageFn, columnsData} from "../../utils/utils";


import {
   NodeSizeInput,
   SingleCheckbox,
   SelectComponent,
   TooltipComponent,
   CloudTitleComponent,
   CustomColorComponent,
   TableSubmitComponent,
   PureFileUploadComponent,
   ChartColorsOtherComponent
} from "../common/plotCommon/PlotComponent";
import {
   RadioWordwrap,
   InputAddonComponent,
   SelectIconColumnStyle
} from "../common/analysisCommon/FormComponent";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";
import cloudApi from "../../fetch/newCloudPlot";
import fetch from "../../fetch/fetch";

import { history } from "../../App";          //忘记这个会导致提交失败
import $ from "jquery";

const { Panel } = Collapse;

const axisFontsizeRe = /^([1-9]|10)?$/;
const fontSizeRe = /^(([1-3][0-9]?)?|[1-9]|40)$/;



let timer = null;
let timerInput = null;

const showText = {
   TRUE: true,
   FALSE: false
};

const showTextReverse = {
   true: "TRUE",
   false: "FALSE"
};

const directionArr = [
   {
      name: "物种到样本",
      value: 1
   },
   {
      name: "双方向",
      value: 2
   },
   {
      name: "样本到物种",
      value: -1
   },
   {
      name: "无方向",
      value: 0
   }
]

const direction_typeArr = [
   {
      name: "色块",
      value: "diffHeight"
   },
   {
      name: "箭头",
      value: "arrows"
   },
]

const link_sortArr = [
   {
      name: "不排序",
      value: "none"
   },
   {
      name: "升序",
      value: "asc"
   },
   {
      name: "降序",
      value: "dec"
   },
]

const blurValueObj = {
   axis_fontsize: 8,
   label_fontsize: 10
}

const labelArr = [
   {
      name: '顺时针',
      value: 'clockwise'
   },
   {
      name: '环绕',
      value: 'inside'
   },
   {
      name: '水平',
      value: 'downward'
   },
];
export default class CirHeatmap extends Component {
   state = {
      tab: 0,
      error: "",
      updateState: 0,
      loading: false,
      project_id: "",
      submitState: 0,
      sample_path: "",
      cloudFile: false,
      plot_file_path: "",
      uploadState: false,
      isFontweight: false,
      submitTxt: "提交绘图",
      updateTxt: "更新绘图",

      columns: [],
      dataSource: [],
      plotImg: "",
      downloadUrl: {},
      submitStatus: true,

      species_color: "NEJM",//物种主题配色
      sample_color: "DEF",//样本主题配色
      gap: "5",//物种——样本
      small_gap: "1",//环状色块

      link_directional: 2,//连线方向
      direction_type: "diffHeight",//方向样式
      link_sort: "none",//排序方式
      link_opacity: 0.5,//透明度 

      show_axis: "TRUE",//绝对丰度
      show_percent_axis: "TRUE",//相对丰度
      axis_fontsize: 8,//刻度标签字号

      show_label: "TRUE",//外圈标签
      label_fontcolor: "#000000",//标签颜色
      label_fontsize: 10,//字号
      label_facing: "clockwise",//位置
   }
   componentDidMount() {
      const { state } = this.props.location;
      if (state && state.project_id) {
         console.log(111111);   //项目中心进入详情
         this.sampleFn("preview");
         this.resultPreview(state.project_id);
         this.setState({
            project_id: state.project_id
         });
      } else if (sessionStorage.getItem("SpeciesCircos")) {
         this.setState({
            loading: false,
            ...JSON.parse(sessionStorage.getItem("SpeciesCircos"))
         });
      } else {
         this.sampleFn("default");
      }

      this.collapseChange(["chartSet", "spaceSet", "lineSet", "outlabelSet", "scaleSet"]);
   }

   componentDidUpdate() {
      if (this.state.cloudFile && this.props.args.path) {
         this.setState(
            {
               submitState: 0,
               cloudFile: false,
               plot_file_path: this.props.args.path
            },
            () => {
               this.cloudFileFn(this.props.args.path);
            }
         );
      }
   }

   componentWillUnmount() {
      clearTimeout(timer);
      clearTimeout(timerInput);

      sessionStorage.removeItem("SpeciesCircos");
   }



   // 右侧图表数据、图表调整
   tabFn = index => {
      this.setState({
         tab: index
      });
   };

   // 图表展开折叠
   collapseChange = key => {
      if (key.includes("colorSet")) {
         this.setState({}, () => {
            this.bindColpickMethods(
               "#header-new-location-set",
               "colorSet",
               // "heatmap_border",
            );
         });
      }
      if (key.includes("spaceSet")) {
         this.setState({}, () => {
            this.bindColpickMethods(
               "#header-new-location-set",
               "spaceSet",
               // "main_title_color"
            );
         });
      }
      if (key.includes("lineSet")) {
         this.setState({}, () => {
            this.bindColpickMethods(
               "#cluster-tree-color",
               "lineSet",
               "rowtree_color",
            );

         });
      }
      if (key.includes("scaleSet")) {
         this.setState({}, () => {
            this.bindColpickMethods(
               "#glabelSet-title-color",
               "labelSet",
               "group_fontcolor"
            );
            this.bindColpickMethods(
               "#rlabelSet-title-color",
               "scaleSet",
               "rownames_fontcolor"
            );
            this.bindColpickMethods(
               "#clabelSet-title-color",
               "scaleSet",
               "colnames_fontcolor"  //行列的class不可相同 会影响
            );
         });
      }
      if (key.includes("outlabelSet")) {
         this.setState({}, () => {
            this.bindColpickMethods(
               "#speciesSet-label-color",
               "outlabelSet",
               "label_fontcolor"
            );
         });
      }
   };

   bindColpickMethods = (type, obj_name, name) => {
      const obj = this.state;
      $(type).colpick({
         layout: "rgbhex",
         livePreview: true,
         color: obj[name],
         onSubmit: (hsb, hex, rgb, el) => {
            if (this.state.loading) {
               message.warning("正在加载中，请稍后再试！");
               return;
            }
            this.setState({
               [name]: "#" + hex
            });
            $(el).colpickHide();
         }
      });
   };

   // 示例接口
   sampleFn = type => {
      handleFetchGet(cloudApi.SpeciesCircos)
         .then(({ data }) => {
            if (data.code === 2000) {
               let obj = {};
               if (type === "default") {
                  const tableObj = columnsData(data.data);
                  obj = {
                     downloadUrl: {
                        ...data.sample_data
                     },
                     columns: tableObj.columns,
                     dataSource: tableObj.data,
                     plot_file_path: data.data.data_path,
                     plotImg:
                        data.sample_data.png.preview + "?random=" + new Date().getTime()
                  };
               }
               obj.submitState = 0;
               obj.sample_path = data.data.data_path;
               this.setState(obj);
            } else {
               message.error(data.message);
            }
         })
         .catch(err => {
            message.error("获取数据失败！");
         });
   };

   // 云端接口
   cloudFileFn = path => {
      handleFetchPostJson(fetch.select_pdata, {
         select_path: path
      })
         .then(({ data }) => {
            let stateObj = {};
            let disappear = {};
            if (data.code === 2000) {
               let dataObj = columnsData({
                  show_data: data.show_data
               });
               stateObj = {
                  submitState: 0,
                  uploadState: true,
                  isFontweight: true,
                  error: "文件上传成功！",
                  columns: dataObj.columns,
                  dataSource: dataObj.data,
                  plot_file_path: data.data_path
               };
               disappear = {
                  error: "",
                  uploadState: false
               };
            } else {
               stateObj = {
                  uploadState: false,
                  error: data.message
               };
            }
            this.setState(stateObj, () => {
               if (data.code !== 2000) return;
               timer = setTimeout(() => {
                  this.setState(disappear);
               }, 3000);
            });
         })
         .catch(err => {
            message.error("获取失败！");
         });
   };

   // 本地上传
   localUpload = (type, data) => {
      if (type === "error") {
         this.setState({
            error: data
         });
      } else {
         if (data.code === 2000) {
            const tableObj = columnsData(data);
            this.setState(
               {
                  submitState: 0,
                  uploadState: true,
                  isFontweight: true,
                  error: "文件上传成功！",
                  columns: tableObj.columns,
                  dataSource: tableObj.data,
                  plot_file_path: data.file_save_path
               },
               () => {
                  timer = setTimeout(() => {
                     this.setState({
                        error: "",
                        uploadState: false
                     });
                  }, 3000);
               }
            );
         } else {
            this.setState({
               error: data.message
            });
         }
      }
   };

   // 结果预览
   resultPreview = id => {
      handleFetchGet(`${cloudApi.SpeciesCircos}/${id}`)
         .then(({ data }) => {
            if (data.code === 2000) {
               const dataObj = columnsData(data.data_file);
               this.setState(
                  {
                     tab: 1,
                     project_id: id,
                     updateState: 2,
                     submitState: 2,
                     downloadUrl: {
                        ...data.plot_data
                     },
                     ...data.param_data,
                     columns: dataObj.columns,
                     dataSource: dataObj.data,
                     plot_file_path: data.data_file.path,
                     plotImg:
                        data.plot_data.png.preview + "?random=" + new Date().getTime()
                  },
                  () => {
                     sessionStorage.setItem("SpeciesCircos", JSON.stringify(this.state));
                  }
               );
            } else {
               message.error(data.message);
            }
         })
         .catch(err => {
            message.error("获取失败！");
         });
   };

   // 提交分析
   submitImg = () => {
      const { loading, submitState, plot_file_path } = this.state;
      if (!storageFn("token")) {
         this.props.args.showPopup(1);
         return;
      } else if (submitState || loading) {
         return;
      } else if (!plot_file_path) {
         message.warning("请上传数据文件！");
         return;
      }

      this.setState({
         loading: true,
         submitState: 1,
         submitTxt: "绘图中..."
      });
      handleFetchPostJson(cloudApi.SpeciesCircos, {
         data_file: plot_file_path,
         plot_param: {
            ...this.saveArg()
         }
      })
         .then(({ data }) => {
            let obj = {};
            if (data.code === 2000) {
               history.replace(location.pathname);

               obj = {
                  tab: 1,
                  updateState: 2,
                  downloadUrl: {
                     ...data.plot_data
                  },
                  project_id: data.project_id,
                  plotImg:
                     data.plot_data.png.preview + "?random=" + new Date().getTime()
                  // submitStatus:
                  //   plot_data.length && plot_data[0].length !== 2 ? true : false
               };
               message.success("绘图成功！");
            } else {
               message.error(data.message);
            }
            this.setState(
               {
                  ...obj,
                  loading: false,
                  submitTxt: "提交绘图",
                  submitState: data.code === 2000 ? 2 : 0
               },
               () => {
                  if (data.code === 2000) {
                     sessionStorage.setItem("SpeciesCircos", JSON.stringify(this.state));
                  }
               }
            );
         })
         .catch(err => {
            message.error("提交失败！");
            this.setState({
               submitState: 0,
               loading: false,
               submitTxt: "提交绘图"
            });
         });
   };

   // 更新
   updateFn = () => {
      const { project_id, loading } = this.state;
      if (!project_id || loading) return;
      let params = this.saveArg();
      this.setState({
         loading: true,
         updateState: 1,
         updateTxt: "更新中..."
      });
      handleFetchPut(cloudApi.SpeciesCircos, {
         project_id: project_id,
         plot_param: params
      })
         .then(({ data }) => {
            if (data.code === 2000) {
               history.replace(location.pathname);
               this.setState({
                  downloadUrl: {
                     ...data.plot_data
                  },
                  plotImg:
                     data.plot_data.png.preview + "?random=" + new Date().getTime()
               });
               message.success("更新成功！");
            } else {
               message.error(data.message);
            }
            this.setState(
               {
                  loading: false,
                  updateState: 2,
                  updateTxt: "更新绘图"
               },
               () => {
                  if (data.code === 2000) {
                     sessionStorage.setItem("SpeciesCircos", JSON.stringify(this.state));
                  }
               }
            );
         })
         .catch(err => {
            this.setState({
               loading: false
            });
            message.error("更新失败！");
         });
   };

   // 下载
   downloadButton = type => {
      let { downloadUrl } = this.state;
      if (!downloadUrl[type]) {
         message.warning("暂无数据！");
         return;
      }
      location.href = downloadUrl[type].down_url;
   };
   // 文件上传选择
   fileTab = index => {
      if (index === 2) {
         this.setState({
            cloudFile: true
         });
         this.props.args.cloudFile(1);
      } else if (index === 3) {
         this.sampleFn("default");
      }
   };
   onChange = e => {
      console.log("radio checked", e.target.value);
      this.setState({
         value: e.target.value
      });
   };

   // 选择类
   selectChange = (value, name, type) => {
      console.log(value, name)
      let obj = {};

      // if (name === 'shading_model') {
      //    obj[name] = value;
      //    obj.rowtree_color = value === '1' ? '#000000' : 'NPG'
      // } else if (name === "heatmap_color") {
      //    obj[name] = bpColor[value];
      // } else 
      if (name === "show_axis" || name === "show_percent_axis" || name === "show_label") {
         obj[name] = showTextReverse[value]
      }
      else {
         obj[name] = value;
      }

      this.setState({
         // [name]: name === "heatmap_color" ? bpColor[value] : name === 'scale' ? showTextReverse[value] : value,
         ...obj
      });
   };

   inputChange = (value, name) => {
      // console.log(value, name)
      if (name === "axis_fontsize") {
         if (!axisFontsizeRe.test(value)) return;
      } else if (name === "label_fontsize") {
         if (!fontSizeRe.test(value)) return;
      }
      this.setState({
         [name]: value
      });
   };



   blurChange = (value, key) => {
      console.log(value, key);
      if (key === "axis_fontsize") {
         if (!(value && axisFontsizeRe.test(value) && value > 4)) {
            value = blurValueObj[key]
         }
      } else if (key === "label_fontsize" && !(value && fontSizeRe.test(value) && value > 4)) {
         value = blurValueObj[key]
      }

      this.setState({
         [key]: value
      });
   };



   // 保存参数
   saveArg = () => {
      const {
         tab,
         loading,
         uploadState,
         cloudFile,
         sample_path,
         isFontweight,
         plot_file_path,
         plotImg,
         groupShow,
         submitStatus,
         error,
         submitState,
         updateState,
         columns,
         submitTxt,
         dataSource,
         downloadUrl,
         project_id,
         updateTxt,
         ...other
      } = this.state;
      return {
         ...other
      };
   };
   render() {
      const {
         tab,
         loading,
         updateState,
         uploadState,
         sample_path,
         isFontweight,
         plot_file_path,
         plotImg,
         submitStatus,
         updateTxt,
         error,
         submitState,
         columns,
         submitTxt,
         dataSource,

         species_color,
         sample_color,
         gap,
         small_gap,

         link_directional,
         direction_type,
         link_sort,
         link_opacity,

         show_axis,
         show_percent_axis,
         axis_fontsize,

         show_label,
         label_fontcolor,
         label_fontsize,
         label_facing,

      } = this.state
      return (
         <div className="plot">
            <div className="plot-content">
               <div className="plot-content-item1">
                  {/* 绘图标题 */}
                  <CloudTitleComponent
                     helpBool={true}
                     title="物种关系circos图"
                     helpTitle="查看帮助"
                     downloadState={true}
                     downloadButton={this.downloadButton}
                  />

                  {/* 表格数据 */}
                  <div className="pc-item1-img">
                     <div
                        id="pci-img-diagram"
                        className="pci-img-diagram"
                        style={{
                           position: "absolute",
                           width: "100%",
                           height: "100%",
                           textAlign: "center"
                        }}
                     >
                        <Spin
                           tip="正在加载中..."
                           spinning={loading}
                           wrapperClassName="spin-loading-lollipop"
                        >
                           <Zmage
                              src={plotImg}
                              style={{
                                 width: "65%"
                              }}
                              className="pcii-diagram-zmage"
                           />
                        </Spin>
                     </div>
                  </div>
               </div>
               <div className="plot-content-item2">
                  {/* 表头 */}
                  <ChartTitleComponent tabFn={this.tabFn} tab={tab} />
                  {/* 文件上传 */}
                  <PureFileUploadComponent
                     tab={tab}
                     error={error}
                     fileTab={this.fileTab}
                     uploadState={uploadState}
                     sample_path={sample_path}
                     isFontweight={isFontweight}
                     plot_file_path={plot_file_path}
                     uploadCallback={this.localUpload}
                  />
                  {/* 表格数据 */}
                  <TableSubmitComponent
                     tab={tab}
                     columns={columns}
                     textareaHide={true}
                     tooltipVisible={true}
                     submitTxt={submitTxt}
                     dataSource={dataSource}
                     dataSourceTitle="数据预览"
                     submitImg={this.submitImg}
                     submitState={submitState}
                     onCancelBtn={false}
                     tooltipStyle={{
                        marginBottom: 10
                     }}
                     tableBoxStyle={{
                        marginTop: 0
                     }}
                     tooltipTxt="下框仅展示部分上传数据"
                  />
                  {/* 图表调整 */}
                  <AdjustmentContainer tab={tab}>
                     <Collapse
                        className="chart-adjust-collapse-style"
                        expandIcon={({ isActive }) => (
                           <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                        )}
                     >
                        <Panel
                           className="header-new-location-set"
                           key="colorSet"
                           forceRender={true}
                           header={
                              <TooltipComponent content="颜色设置" status={updateState} />
                           }
                           // disabled={storageFn("token") && updateState ? false : true}
                           style={{
                              paddingTop: 0
                           }}
                        >
                           <ChartColorsOtherComponent
                              selectValue={species_color}
                              labelName="物种颜色"
                              selectChange={value =>
                                 this.selectChange(value, "species_color")
                              }
                              labelNameStyle={{
                                 whiteSpace: "nowrap"
                              }}
                              selectStyle={{
                                 width: 210,
                                 marginLeft: 30
                              }}
                           />
                           <ChartColorsOtherComponent
                              selectValue={sample_color}
                              labelName="样本颜色"
                              selectChange={value =>
                                 this.selectChange(value, "sample_color")
                              }
                              labelNameStyle={{
                                 whiteSpace: "nowrap",
                                 marginTop: 20
                              }}
                              selectStyle={{
                                 width: 210,
                                 marginLeft: 30,
                                 marginTop: 25
                              }}
                           />
                        </Panel>

                        <Panel
                           className="header-new-location-set"
                           key="spaceSet"
                           forceRender={true}
                           header={
                              <TooltipComponent content="间距设置" status={updateState} />
                           }
                           // disabled={storageFn("token") && updateState ? false : true}
                           style={{
                              paddingTop: 0
                           }}
                        >
                           <NodeSizeInput
                              iconType="symbol"
                              labelName="物种—样本"
                              inputDisabled={true}
                              sliderMax={360}
                              endMax={360}
                              iconLeft="icon-Species_s_narrow"
                              iconRight="icon-Species_s_width"
                              sliderValue={Number(gap)}
                              sliderChange={value =>
                                 this.selectChange(value, "gap", "slider")
                              }
                              inputValue={gap.toString()}
                              inputChange={e =>
                                 this.selectChange(e.target.value, "gap", "input")
                              }
                              labelNameStyle={{
                                 marginRight: 18
                              }}
                              nodeSizeStyle={{
                                 marginTop: 25
                              }}
                              radioStyle={{
                                 display: "none"
                              }}
                              nodeSizeWrap={{
                                 marginTop: -6
                              }}
                           />
                           <NodeSizeInput
                              iconType="symbol"
                              labelName="环状色块"
                              inputDisabled={true}
                              startMin={1}
                              sliderMin={1}
                              sliderMax={30}
                              endMax={30}
                              iconLeft="icon-annular_narrow"
                              iconRight="icon-ring_width"
                              sliderValue={Number(small_gap)}
                              sliderChange={value =>
                                 this.selectChange(value, "small_gap", "slider")
                              }
                              inputValue={small_gap.toString()}
                              inputChange={e =>
                                 this.selectChange(e.target.value, "small_gap", "input")
                              }
                              labelNameStyle={{
                                 marginRight: 18
                              }}
                              nodeSizeStyle={{
                                 marginTop: 25
                              }}
                              radioStyle={{
                                 display: "none"
                              }}
                              nodeSizeWrap={{
                                 marginTop: -6
                              }}
                           />
                        </Panel>
                        <Panel
                           className="header-new-location-set"
                           key="lineSet"
                           forceRender={true}
                           header={
                              <TooltipComponent content="连线设置" status={updateState} />
                           }
                           // disabled={storageFn("token") && updateState ? false : true}
                           style={{
                              paddingTop: 0
                           }}
                        >
                           <SelectComponent
                              labelName="方向"
                              value={link_directional}
                              selectArr={directionArr}
                              selectChange={value =>
                                 this.selectChange(value, "link_directional")
                              }
                              selectStyle={{
                                 width: 210
                              }}
                              selectBox={{
                                 paddingLeft: 5
                              }}
                              labelNameStyle={{
                                 marginRight: 70
                              }}
                           />
                           <RadioWordwrap
                              value={direction_type}
                              labelName="方向样式"
                              radioArr={direction_typeArr}
                              radioStyle={{
                                 paddingLeft: 5,
                                 marginTop: 25,
                                 marginBottom: 25
                              }}
                              labelNameStyle={{
                                 display: "block",
                                 width: 86,
                                 marginRight: 15
                              }}
                              radioChange={value =>
                                 this.selectChange(value, "direction_type")
                              }
                           />

                           <RadioWordwrap
                              value={link_sort}
                              labelName="排序方式"
                              radioArr={link_sortArr}
                              radioStyle={{
                                 paddingLeft: 5,
                                 marginTop: 25,
                                 marginBottom: 25
                              }}
                              labelNameStyle={{
                                 display: "block",
                                 width: 86,
                                 marginRight: 15
                              }}
                              radioChange={value =>
                                 this.selectChange(value, "link_sort")
                              }
                           />
                           <NodeSizeInput
                              step={0.1}
                              startMin={0}
                              sliderMin={0}
                              sliderMax={1}
                              inputDisabled={true}
                              endMax={1}
                              labelName="透明度"
                              sliderValue={Number(link_opacity)}
                              sliderChange={value =>
                                 this.selectChange(value, "link_opacity", "slider")
                              }
                              inputValue={link_opacity.toString()}
                              inputBlur={e =>
                                 this.inputBlur(e.target.value, "link_opacity")
                              }
                              inputChange={e =>
                                 this.inputChange(
                                    e.target.value,
                                    "link_opacity",
                                    "input"
                                 )
                              }
                              radioStyle={{
                                 display: "none"
                              }}
                              iconStyle={{
                                 display: "none"
                              }}
                              nodeSizeStyle={{
                                 marginTop: 30,
                                 paddingLeft: 25
                              }}
                              nodeSizeWrap={{
                                 marginTop: -7,
                                 marginLeft: -10
                              }}
                              labelNameStyle={{
                                 marginRight: 15
                              }}
                              inputStyle={{ width: 62 }}
                              sliderStyle={{
                                 width: 225
                              }}
                              inputWrapStyle={{
                                 width: 225
                              }}
                           />
                        </Panel>
                        <Panel
                           className="header-new-location-set"
                           key="scaleSet"
                           forceRender={true}
                           header={
                              <TooltipComponent content="刻度设置" status={updateState} />
                           }
                           // disabled={storageFn("token") && updateState ? false : true}
                           style={{
                              paddingTop: 0
                           }}
                        >
                           <SingleCheckbox
                              labelName="绝对丰度"
                              checkedName="显示"
                              checked={showText[show_axis]}
                              labelNameStyle={{
                                 marginRight: 20
                              }}
                              singleBoxStyle={{
                                 marginTop: 10,
                                 marginBottom: 25
                              }}
                              checkedChange={e =>
                                 this.selectChange(e.target.checked, "show_axis")
                              }
                           />
                           <SingleCheckbox
                              labelName="相对丰度(%)"
                              checkedName="显示"
                              checked={showText[show_percent_axis]}
                              labelNameStyle={{
                                 marginRight: 20
                              }}
                              singleBoxStyle={{
                                 marginTop: 15,
                                 marginBottom: 25
                              }}
                              checkedChange={e =>
                                 this.selectChange(e.target.checked, "show_percent_axis")
                              }
                           />
                           <InputAddonComponent
                              labelName="标签字号"
                              value={axis_fontsize}
                              inputAddonStyle={{
                                 paddingLeft: 5,
                                 marginTop: 25,
                                 marginBottom: 25
                              }}
                              inputStyle={{
                                 width: 210,
                                 marginLeft: 20
                              }}
                              labelNameStyle={{
                                 display: "block",
                                 width: 86
                              }}
                              placeholder="取值范围[5-10]，默认值8"
                              onChange={e =>
                                 this.inputChange(e.target.value, "axis_fontsize")
                              }
                              onBlur={e =>
                                 this.blurChange(e.target.value, "axis_fontsize")
                              }
                           />
                        </Panel>
                        <Panel
                           className="header-new-location-set"
                           key="outlabelSet"
                           forceRender={true}
                           header={
                              <TooltipComponent content="外圈标签设置" status={updateState} />
                           }
                           // disabled={storageFn("token") && updateState ? false : true}
                           style={{
                              paddingTop: 0
                           }}
                        >
                           <SingleCheckbox
                              labelName="标签"
                              checkedName="显示"
                              checked={showText[show_label]}
                              labelNameStyle={{
                                 marginRight: 10
                              }}
                              singleBoxStyle={{
                                 marginTop: 10,
                                 marginBottom: 25
                              }}
                              checkedChange={e =>
                                 this.selectChange(e.target.checked, "show_label")
                              }
                           />
                           <CustomColorComponent
                              colorBg={label_fontcolor}
                              labelName="颜色"
                              colorClass="speciesSet-label-color"
                              customColorStyle={{
                                 marginTop: 25,
                                 paddingLeft: 5,
                                 marginBottom: 25
                              }}
                              labelNameStyle={{
                                 display: "block",
                                 width: 86,
                                 marginRight: 10
                              }}
                              customTemplatStyle={{
                                 width: 210,
                                 background: "#fff"
                              }}
                           />
                           <InputAddonComponent
                              labelName="字号"
                              value={label_fontsize}
                              inputAddonStyle={{
                                 paddingLeft: 5,
                                 marginTop: 25,
                                 marginBottom: 25
                              }}
                              inputStyle={{
                                 width: 210,
                                 marginLeft: 10
                              }}
                              labelNameStyle={{
                                 display: "block",
                                 width: 86
                              }}
                              placeholder="取值范围[5-40]，默认值10"
                              onChange={e =>
                                 this.inputChange(e.target.value, "label_fontsize")
                              }
                              onBlur={e =>
                                 this.blurChange(e.target.value, "label_fontsize")
                              }
                           />
                           <RadioWordwrap
                              value={label_facing}
                              labelName="方向"
                              radioArr={labelArr}
                              radioStyle={{
                                 paddingLeft: 5,
                                 marginTop: 25,
                                 marginBottom: 25
                              }}
                              labelNameStyle={{
                                 display: "block",
                                 width: 86,
                                 marginRight: 10
                              }}
                              radioChange={value =>
                                 this.selectChange(value, "label_facing")
                              }
                           />
                        </Panel>
                     </Collapse>
                  </AdjustmentContainer>
                  {tab === 1 && (
                            <UpdateComponent
                                updateImg={this.updateFn}
                                updateState={updateState}
                                updateTxt={updateTxt}
                            />
                        )}
               </div>

            </div>

         </div>

      )
   }

}



