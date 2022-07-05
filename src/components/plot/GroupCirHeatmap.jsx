import React, { Component } from "react";
import { Collapse, Icon, message, Spin } from "antd";
import Zmage from "react-zmage";
import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
    handleFetchGet,
    handleFetchPut,
    handleFetchPostJson
} from "../../request/request";
import { storageFn, columnsData, fontSizeStaticArr } from "../../utils/utils";


import {
    TableModal,
    NodeSizeInput,
    SelectComponent,
    TooltipComponent,
    ThemeSetComponent,
    CloudTitleComponent,
    CustomColorComponent,
    SelectInputComponent,
    TableSubmitComponent,
    DownloadMenuComponent,
    ThemeSetRotateComponent,
    PureFileUploadComponent,
    MultiCheckedIconComponent
} from "../common/plotCommon/PlotComponent";
import {
    RadioWordwrap,
    InputAddonComponent,
    SelectIconColumnStyle
} from "../common/analysisCommon/FormComponent";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";
import cloudApi from "../../fetch/newCloudPlot";
import fetch from "../../fetch/fetch";


import { history } from "../../App";
import $ from "jquery";

let timer = null;
let timerInput = null;

const colorIcon = {
    AAAS: "first_color",
    NPG: "seventh_color",
    NEJM: "third_color",
    JAMA: "fourth_color",
    report: "fifth_color",
    DEF: "sixth_color",
    Lancet: "second_color",
    BrBG: "eighth_color",
    PiYG: "ninth_color",
    RdBu: "tenth_color",
    bl2rd: "eleventh_color",
    gnbu: "twelfth_color",
    Gwr: "thirteenth_color",
    matlablike: "fourteenth_color",
    Bwr: "fifteenth_color"
};
const bpColor = {
    first_color: "AAAS",
    seventh_color: "NPG",
    third_color: "NEJM",
    fourth_color: "JAMA",
    fifth_color: "report",
    sixth_color: "DEF",
    second_color: "Lancet",
    eighth_color: "BrBG",
    ninth_color: "PiYG",
    tenth_color: "RdBu",
    eleventh_color: "bl2rd",
    twelfth_color: "gnbu",
    thirteenth_color: "Gwr",
    fourteenth_color: "matlablike",
    fifteenth_color: "Bwr"
};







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
        tableVisible: false,
        uploadState: false,
        isFontweight: false,
        submitTxt: "提交绘图",
        updateTxt: "更新绘图",

        columns: [],
        dataSource: [],
        plotImg: "",
        downloadUrl: {},
        submitStatus: true,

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
        } else if (sessionStorage.getItem("GroupCirHeatmap")) {
            this.setState({
                loading: false,
                ...JSON.parse(sessionStorage.getItem("GroupCirHeatmap"))
            });
        } else {
            this.sampleFn("default");
        }

        this.collapseChange(["chartSet", "dataSet", "clusterTreeSet", "labelSet", "legendSet"]);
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

        sessionStorage.removeItem("GroupCirHeatmap");
    }



      // 右侧图表数据、图表调整
      tabFn = index => {
        this.setState({
            tab: index
        });
    };

    // 图表展开折叠
    collapseChange = key => {
        if (key.includes("chartSet")) {
            this.setState({}, () => {
                this.bindColpickMethods(
                    "#chartSet-heatmap-border-color",
                    "chartSet",
                    "heatmap_border",
                    // "heatmap_border",
                );
            });
        }
        if (key.includes("dataSet")) {
            this.setState({}, () => {
                this.bindColpickMethods(
                    // "#themeSet-title-color",
                    "dataSet",
                    // "main_title_color"
                );
            });
        }
        if (key.includes("clusterTreeSet")) {
            this.setState({}, () => {
                this.bindColpickMethods(
                    "#cluster-tree-color",
                    "clusterTreeSet",
                    "rowtree_color",
                );
              
            });
        }
        if (key.includes("labelSet")) {
            this.setState({}, () => {
                this.bindColpickMethods(
                    "#rlabelSet-title-color",
                    "labelSet",
                    "rownames_fontcolor"
                );
                this.bindColpickMethods(
                    "#clabelSet-title-color",
                    "labelSet",
                    "colnames_fontcolor"  //行列的class不可相同 会影响
                );
            });
        }
        if (key.includes("legendSet")) {
            this.setState({}, () => {
                this.bindColpickMethods(
                    "#legendSet-text-color",
                    "legendSet",
                    "legend_label_color"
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
        handleFetchGet(cloudApi.GroupCirHeatmap)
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

   
    saveArg = () => {
        const {
            downloadUrl,
            loading,


            ...other
        } = this.state;
        return {
            ...other,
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
        } = this.state
        return (
            <div className="plot">
                <div className="plot-content">
                    <div className="plot-content-item1">
                        {/* 绘图标题 */}
                        <CloudTitleComponent
                            helpBool={true}
                            title="分组环形热图"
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
                </div>

            </div>

        )
    }

}


