import React, { Component } from "react";
import { Collapse, Icon, message, Spin } from "antd";
import Zmage from "react-zmage";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { cloudPlotMsgSuccess } from "../../utils/utils";
import ProjectSelectComponent from "../common/plotCommon/ProjectSelectComponent";



import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
    handleFetchGet,
    handleFetchPut,
    handleFetchPostJson
} from "../../request/request";
import { storageFn, columnsData } from "../../utils/utils";


import {
    NodeSizeInput,
    SingleCheckbox,
    SelectComponent,
    TooltipComponent,
    CloudTitleComponent,
    CustomColorComponent,
    TableSubmitComponent,
    ChartColorsOtherComponent,
    PureFileUploadComponent,
} from "../common/plotCommon/PlotComponent";
import {
    RadioWordwrap,
    InputAddonComponent,
    SelectIconColumnStyle
} from "../common/analysisCommon/FormComponent";
import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";
import cloudApi from "../../fetch/newCloudPlot";
import fetch from "../../fetch/fetch";
import { gradientColor_second } from './../../utils/colorsSet'



import { history } from "../../App";
import $ from "jquery";

const { Panel } = Collapse;

const fontSizeRe = /^(([1-3][0-9]?)?|[1-9]|40)$/;
const rowtreeHeightRe = /^(([1][0-5]?)|[1-9]|15|1)?$/;
const legendHeightRe = /^(([3-5][0-9]?)?|[1-9]|60)$/;





let timer = null;
let timerInput = null;


// const colorIcon = {
//     AAAS: "first_color",
//     NPG: "seventh_color",
//     NEJM: "third_color",
//     JAMA: "fourth_color",
//     report: "fifth_color",
//     DEF: "sixth_color",
//     Lancet: "second_color",
//     BrBG: "eighth_color",
//     PiYG: "ninth_color",
//     RdBu: "tenth_color",
//     bl2rd: "eleventh_color",
//     gnbu: "twelfth_color",
//     Gwr: "thirteenth_color",
//     matlablike: "fourteenth_color",
//     Bwr: "fifteenth_color"
// };
// const bpColor = {
//     first_color: "AAAS",
//     seventh_color: "NPG",
//     third_color: "NEJM",
//     fourth_color: "JAMA",
//     fifth_color: "report",
//     sixth_color: "DEF",
//     second_color: "Lancet",
//     eighth_color: "BrBG",
//     ninth_color: "PiYG",
//     tenth_color: "RdBu",
//     eleventh_color: "bl2rd",
//     twelfth_color: "gnbu",
//     thirteenth_color: "Gwr",
//     fourteenth_color: "matlablike",
//     fifteenth_color: "Bwr"
// };

const groupColorarrs = [
    // {
    //     name: "渐变色",
    //     value: "gradient_color"
    // },
    ...gradientColor_second
]
const showText = {
    TRUE: true,
    FALSE: false
};

const showTextReverse = {
    true: "TRUE",
    false: "FALSE"
};


// 是否标准化
const scaleArr = [
    {
        name: "是",
        value: true
    },
    {
        name: "否",
        value: false
    }
]
// 聚类方式
const clusterMethods = [
    {
        name: '按行聚类',
        value: 'row'
    },
    {
        name: '不聚类',
        value: 'none'
    },
];
//聚类方法
const clusterWays = [
    "single",
    "complete",
    "ward.D",
    "ward.D2",
    "average",
    "centroid",
    "median"
];
//距离算法
const distanceArrs = [
    "euclidean",
    "maximum",
    "manhattan",
    "canberra",
    "minkowski"
];

const colorWayModel = [
    {
        name: "单色",
        value: "1"
    },
    {
        name: "主题色",
        value: "0"
    }
];
// 聚类树设置 颜色
const trackColorDisplay = {
    1: ["flex", "none"],
    0: ["none", "flex"]
};
// 聚类树设置 方向
const dirArr = [
    {
        name: "外侧",
        value: "outside"
    },
    {
        name: "内侧",
        value: "inside"
    }
];

const groupArr = [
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
//图例方向
const legendDirectiontArr = [
    {
        name: "垂直",
        value: "vertical"
    },
    {
        name: "水平",
        value: "horizontal"
    }
];

//图例位置
const legendLocatArr = [
    {
        name: "中心",
        value: "center"
    },
    {
        name: "左下",
        value: "left-bottom"
    },
    {
        name: "右下",
        value: "right-bottom"
    }
];
const blurValueObj = {
    rownames_fontsize: 15,
    colnames_fontsize: 15,
    rowtree_height: 10,
    legend_height: 30,
    group_fontsize: 25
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
        uploadState: false,
        isFontweight: false,
        submitTxt: "提交绘图",
        updateTxt: "更新绘图",

        columns: [],
        dataSource: [],
        plotImg: "",
        downloadUrl: {},
        submitStatus: true,

        heatmap_color: "RdBu",//图表颜色
        heatmap_border: "#FFFFFF",//边框颜色
        gap: 20,//圆环缺口
        heatmap_height: 45,//圆环半径 热图高度

        cluster: "row",//聚类方式
        cluster_method: "complete",//聚类方法
        distance_method: "euclidean",//距离计算

        scale: false,//是否标准化
        rowtree_color: "#000000",//聚类树颜色
        rowtree_side: "inside",//聚类树位置
        rowtree_height: 10,//聚类树高度

        show_group: "TRUE",//是否显示分组名
        group_facing: "clockwise",//分组方向
        group_fontsize: 25,//分组字号
        group_fontcolor: "#000000",//分组字颜色


        show_rownames: "TRUE",//是否显示行名
        rownames_fontcolor: "#000000",//行标签颜色
        rownames_fontsize: 15,//行名字号

        show_colnames: "TRUE",//是否显示列名
        colnames_fontcolor: "#000000",//列标签颜色
        colnames_fontsize: 15,//列名字号

        show_legend: "TRUE",//是否显示图例
        legend_title: "",//图例标题
        legend_direction: "vertical",//图例方向
        legend_height: 30,//图例高度
        legend_location: "center",//图例位置

        activeKey: [],//控制图表调整分组的开关
        shading_model: "1",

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

        // this.collapseChange(["chartSet", "dataSet", "clusterTreeSet", "labelSet", "legendSet"]);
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
        this.setState({
            activeKey: key
        })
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
                    "#glabelSet-title-color",
                    "labelSet",
                    "group_fontcolor"
                );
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
        handleFetchGet(`${cloudApi.GroupCirHeatmap}/${id}`)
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
                            sessionStorage.setItem("GroupCirHeatmap", JSON.stringify(this.state));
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
            // loading: true,
            submitState: 1,
            submitTxt: "绘图中..."
        });
        handleFetchPostJson(cloudApi.GroupCirHeatmap, {
            data_file: plot_file_path,
            plot_param: {
                ...this.saveArg()
            }
        })
            .then(({ data }) => {
                let obj = {};
                if (data.code === 2000) {
                    history.replace(location.pathname);
                    cloudPlotMsgSuccess(data.project_id);
                    obj = {
                        // tab: 1,
                        // updateState: 2,
                        // downloadUrl: {
                        //     ...data.plot_data
                        // },
                        updateState: 0,
                        submitState: 0,
                        project_id: data.project_id,
                        // plotImg:
                        //     data.plot_data.png.preview + "?random=" + new Date().getTime()
                        // submitStatus:
                        //   plot_data.length && plot_data[0].length !== 2 ? true : false
                    };
                    // message.success("绘图成功！");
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
                            sessionStorage.setItem("GroupCirHeatmap", JSON.stringify(this.state));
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
            // loading: true,
            updateState: 1,
            updateTxt: "更新中..."
        });
        handleFetchPut(cloudApi.GroupCirHeatmap, {
            project_id: project_id,
            plot_param: params
        })
            .then(({ data }) => {
                if (data.code === 2000) {
                    history.replace(location.pathname);
                    this.setState({
                        // downloadUrl: {
                        //     ...data.plot_data
                        // },
                        // plotImg:
                        //     data.plot_data.png.preview + "?random=" + new Date().getTime()
                    });
                    // message.success("更新成功！");
                    cloudPlotMsgSuccess(data.project_id);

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
                            sessionStorage.setItem("GroupCirHeatmap", JSON.stringify(this.state));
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

        if (name === 'shading_model') {
            obj[name] = value;
            obj.rowtree_color = value === '1' ? '#000000' : 'NPG'
        }
        // else if (name === "heatmap_color") {
        //     obj[name] = bpColor[value];
        // } 
        else if (name === "show_rownames" || name === "show_colnames" || name === "show_legend" || name === "show_group") {
            obj[name] = showTextReverse[value]
        }
        // else if (name === "rowtree_color") {
        //     obj[name] = bpColor[value]
        // } 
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
        if (name === "rownames_fontsize" || name === "colnames_fontsize" || name === "group_fontsize") {
            if (!fontSizeRe.test(value)) return;
        } else if (name === "rowtree_height") {
            if (!rowtreeHeightRe.test(value)) return;
        } else if (name === "legend_height") {
            if (!legendHeightRe.test(value)) return;
        }
        this.setState({
            [name]: value
        });
    };

    blurChange = (value, key) => {
        console.log(value, key);
        if (key === "rownames_fontsize" || key === "colnames_fontsize" || key === "group_fontsize") {
            if (!(value && fontSizeRe.test(value) && value > 4)) {
                value = blurValueObj[key]
            }
        } else if (key === "rowtree_height" && !(value && rowtreeHeightRe.test(value))) {
            value = blurValueObj[key]
        } else if (key === "legend_height") {
            if (!(value && legendHeightRe.test(value) && value > 29)) {
                value = blurValueObj[key]
            }
        }
        this.setState({
            [key]: value
        });
    };
    inputBlur = (value, type) => {
        if (!this.state[type]) {
            this.setState({
                [type]: blurObj[type]
            });
        }
    };

    stateChange = () => {
        this.sampleFn("default");
        this.setState({
            updateState: 0,
            activeKey: []
        })
    }

    projectCallBack = (value, type) => {
        if (type == "change") {
            this.setState({
                project_id: value
            });
            if (value == "") {
                this.stateChange()
            } else {
                this.resultPreview(value);
            }
        } else {
            if (value) {
                this.setState({
                    project_id: ""
                });
                this.stateChange()

            }
        }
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

            heatmap_color,
            heatmap_border,
            heatmap_height,
            gap,
            scale,
            cluster,
            cluster_method,
            distance_method,
            shading_model,
            rowtree_color,
            rowtree_side,
            rowtree_height,
            show_group,
            group_facing,
            group_fontsize,
            group_fontcolor,
            show_rownames,
            rownames_fontcolor,
            rownames_fontsize,
            show_colnames,
            colnames_fontcolor,
            colnames_fontsize,
            rownames_side,
            show_legend,
            legend_title,
            legend_direction,
            legend_height,
            legend_location,
            project_id,
            activeKey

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
                            resultBool={true}
                            downloadState={true}
                            downloadButton={this.downloadButton}
                        />
                        <ProjectSelectComponent
                            {...{
                                project_id: project_id,
                                projectCallBack: this.projectCallBack
                            }}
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
                                className="chart-adjust-collapse-style chr-circos-collapse-style"
                                expandIcon={({ isActive }) => (
                                    <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                                )}
                                onChange={key => this.collapseChange(key)}
                                activeKey={activeKey}
                            >
                                <Panel
                                    key="chartSet"
                                    forceRender={true}
                                    header={
                                        <TooltipComponent content="热图设置" status={updateState} />
                                    }
                                    disabled={storageFn("token") && updateState ? false : true}
                                    style={{
                                        paddingTop: 0
                                    }}
                                >
                                    <SelectIconColumnStyle
                                        value={heatmap_color}
                                        labelName="热图颜色"
                                        colorsArr={groupColorarrs}
                                        selectChartChange={value =>
                                            this.selectChange(value, "heatmap_color")
                                        }
                                        selectBoxStyle={{
                                            marginTop: 25,
                                            paddingLeft: 25
                                        }}
                                        selectStyle={{
                                            width: 190
                                        }}
                                        labelNameStyle={{
                                            marginRight: 30
                                        }}
                                    />
                                    <CustomColorComponent
                                        colorBg={heatmap_border}
                                        labelName="边框颜色"
                                        colorClass="chartSet-heatmap-border-color"
                                        customColorStyle={{
                                            marginTop: 25,
                                            paddingLeft: 25,
                                            marginBottom: 25
                                        }}
                                        labelNameStyle={{
                                            display: "block",
                                            width: 86,
                                            marginRight: 0
                                        }}
                                        customTemplatStyle={{
                                            width: 210,
                                            background: "#fff"
                                        }}
                                    />

                                    <NodeSizeInput
                                        iconType="symbol"
                                        labelName="圆环半径"
                                        inputDisabled={true}
                                        startMin={1}
                                        sliderMin={1}
                                        sliderMax={50}
                                        endMax={50}
                                        iconLeft="icon-small_diameter"
                                        iconRight="icon-large_diameter"
                                        sliderValue={Number(heatmap_height)}
                                        sliderChange={value =>
                                            this.selectChange(value, "heatmap_height", "slider")
                                        }
                                        inputValue={heatmap_height.toString()}
                                        inputChange={e =>
                                            this.selectChange(e.target.value, "heatmap_height", "input")
                                        }
                                        labelNameStyle={{
                                            marginRight: 0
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
                                        tooltipStatus={true}
                                        title="缺口度数＜360°/组数"
                                        inputDisabled={true}
                                        iconType="symbol"
                                        labelName="圆环缺口"
                                        sliderMax={360}
                                        endMax={360}
                                        iconLeft="icon-small_diameter"
                                        iconRight="icon-big_gap1"
                                        sliderValue={Number(gap)}
                                        sliderChange={value =>
                                            this.selectChange(value, "gap", "slider")
                                        }
                                        inputValue={gap.toString()}
                                        inputChange={e =>
                                            this.selectChange(e.target.value, "gap", "input")
                                        }
                                        labelNameStyle={{
                                            width: 'auto',
                                            marginRight: 10

                                        }}
                                        nodeSizeStyle={{
                                            marginTop: 25,
                                            marginBottom: 25,
                                        }}
                                        radioStyle={{
                                            display: "none"
                                        }}
                                        nodeSizeWrap={{
                                            marginTop: -7
                                        }}
                                        iconRightStyle={{
                                            fontSize: 35
                                        }}
                                    />
                                </Panel>
                                <Panel
                                    key="dataSet"
                                    forceRender={true}
                                    header={
                                        <TooltipComponent content="数据处理" status={updateState} />
                                    }
                                    disabled={storageFn("token") && updateState ? false : true}
                                    style={{
                                        paddingTop: 0
                                    }}
                                >
                                    <RadioWordwrap
                                        value={scale}
                                        labelName="标准化"
                                        radioArr={scaleArr}
                                        radioStyle={{
                                            paddingLeft: 25,
                                            marginTop: 25,
                                            marginBottom: 25
                                        }}
                                        labelNameStyle={{
                                            display: "block",
                                            width: 86,
                                            marginRight: 0
                                        }}
                                        radioChange={value =>
                                            this.selectChange(value, "scale")
                                        }
                                    />
                                    <RadioWordwrap
                                        value={cluster}
                                        labelName="聚类方式"
                                        radioArr={clusterMethods}
                                        radioStyle={{
                                            paddingLeft: 25,
                                            marginTop: 25,
                                            marginBottom: 25
                                        }}
                                        labelNameStyle={{
                                            display: "block",
                                            width: 86,
                                            marginRight: 0
                                        }}
                                        radioChange={value =>
                                            this.selectChange(value, "cluster")
                                        }
                                    />
                                    <SelectComponent
                                        labelName="聚类方法"
                                        value={cluster_method}
                                        selectArr={clusterWays}
                                        selectBox={{
                                            paddingLeft: 25
                                        }}
                                        selectStyle={{
                                            width: 230,
                                            height: 32,
                                            marginBottom: 24
                                        }}
                                        labelNameStyle={{
                                            display: "block",
                                            width: 86,
                                            marginRight: 0,
                                            marginBottom: 28
                                        }}
                                        selectChange={value => this.selectChange(value, "cluster_method")}
                                    />
                                    <SelectComponent
                                        labelName="距离算法"
                                        value={distance_method}
                                        selectArr={distanceArrs}
                                        selectBox={{
                                            paddingLeft: 25
                                        }}
                                        selectStyle={{
                                            width: 230,
                                            height: 32,
                                            marginBottom: 24
                                        }}
                                        labelNameStyle={{
                                            display: "block",
                                            width: 86,
                                            marginRight: 0,
                                            marginBottom: 28
                                        }}
                                        selectChange={value => this.selectChange(value, "distance_method")}
                                    />
                                </Panel>
                                <Panel
                                    key="clusterTreeSet"
                                    forceRender={true}
                                    header={
                                        <TooltipComponent content="聚类树设置" status={updateState} />
                                    }
                                    disabled={storageFn("token") && updateState ? false : true}
                                    style={{
                                        paddingTop: 0
                                    }}
                                >
                                    <RadioWordwrap
                                        value={shading_model}
                                        labelName="颜色"
                                        radioArr={colorWayModel}
                                        radioStyle={{
                                            paddingLeft: 25,
                                            marginBottom: 25,
                                            marginTop: 25
                                        }}
                                        labelNameStyle={{
                                            display: "block",
                                            width: 86,
                                            marginRight: 0
                                        }}
                                        radioChange={value =>
                                            this.selectChange(value, "shading_model")
                                        }
                                    />
                                    <CustomColorComponent
                                        colorBg={rowtree_color}
                                        labelName=" "
                                        colorClass="cluster-tree-color"
                                        customColorStyle={{
                                            display: trackColorDisplay[shading_model][0],
                                            marginTop: 25,
                                            paddingLeft: 25,
                                            marginBottom: 25
                                        }}
                                        labelNameStyle={{
                                            display: "block",
                                            width: 86,
                                            marginRight: 0
                                        }}
                                        customTemplatStyle={{
                                            width: 210,
                                            background: "#fff"
                                        }}
                                    />
                                    <ChartColorsOtherComponent
                                        selectValue={rowtree_color}
                                        labelName=" "
                                        selectChange={value =>
                                            this.selectChange(value, "rowtree_color")
                                        }
                                        labelNameStyle={{
                                            whiteSpace: "nowrap"
                                        }}
                                        selectStyle={{
                                            width: 190,
                                            marginLeft: 70
                                        }}
                                        chartColorsBox={{
                                            display: trackColorDisplay[shading_model][1],
                                        }}

                                    />

                                    <RadioWordwrap
                                        value={rowtree_side}
                                        labelName="位置"
                                        radioArr={dirArr}
                                        radioStyle={{
                                            paddingLeft: 25,
                                            marginTop: 25,
                                            marginBottom: 25
                                        }}
                                        labelNameStyle={{
                                            display: "block",
                                            width: 86,
                                            marginRight: 0
                                        }}
                                        radioChange={value =>
                                            this.selectChange(value, "rowtree_side")
                                        }
                                    />
                                    <InputAddonComponent
                                        labelName="高度"
                                        value={rowtree_height}
                                        inputAddonStyle={{
                                            paddingLeft: 25,
                                            marginTop: 25,
                                            marginBottom: 25
                                        }}
                                        inputStyle={{
                                            width: 210,
                                            marginLeft: 0
                                        }}
                                        labelNameStyle={{
                                            display: "block",
                                            width: 86
                                        }}
                                        placeholder="取值范围[0-15]，默认值10"
                                        onChange={e =>
                                            this.inputChange(e.target.value, "rowtree_height")
                                        }
                                        onBlur={e =>
                                            this.blurChange(e.target.value, "rowtree_height")
                                        }
                                    />
                                </Panel>
                                <Panel
                                    key="labelSet"
                                    forceRender={true}
                                    header={
                                        <TooltipComponent content="标签设置" status={updateState} />
                                    }
                                    disabled={storageFn("token") && updateState ? false : true}
                                    style={{
                                        paddingTop: 0
                                    }}
                                >
                                    <SingleCheckbox
                                        labelName="分组标签"
                                        checkedName="显示"
                                        checked={showText[show_group]}
                                        labelNameStyle={{
                                            marginRight: 10
                                        }}
                                        singleBoxStyle={{
                                            marginTop: 25,
                                            marginBottom: 25,
                                        }}
                                        checkedChange={e =>
                                            this.selectChange(e.target.checked, "show_group")
                                        }
                                    />
                                    <div className={`${showText[show_group] ? "" : " hide"}`}>
                                        <CustomColorComponent
                                            colorBg={group_fontcolor}
                                            labelName="颜色"
                                            colorClass="glabelSet-title-color"
                                            customColorStyle={{
                                                marginTop: 25,
                                                paddingLeft: 25
                                            }}
                                            labelNameStyle={{
                                                display: "block",
                                                width: 86,
                                                marginRight: 0
                                            }}
                                            customTemplatStyle={{
                                                width: 210,
                                                background: "#fff"
                                            }}
                                        />
                                        <InputAddonComponent
                                            labelName="字号"
                                            value={group_fontsize}
                                            inputAddonStyle={{
                                                paddingLeft: 25,
                                                marginTop: 25,
                                                marginBottom: 25
                                            }}
                                            inputStyle={{
                                                width: 210,
                                                marginLeft: 0
                                            }}
                                            labelNameStyle={{
                                                display: "block",
                                                width: 86
                                            }}
                                            placeholder="取值范围[5-40]，默认值25"
                                            onChange={e =>
                                                this.inputChange(e.target.value, "group_fontsize")
                                            }
                                            onBlur={e =>
                                                this.blurChange(e.target.value, "group_fontsize")
                                            }
                                        />
                                        <RadioWordwrap
                                            value={group_facing}
                                            labelName="方向"
                                            radioArr={groupArr}
                                            radioStyle={{
                                                paddingLeft: 25,
                                                marginTop: 25,
                                                marginBottom: 25
                                            }}
                                            labelNameStyle={{
                                                display: "block",
                                                width: 86,
                                                marginRight: 0
                                            }}
                                            radioChange={value =>
                                                this.selectChange(value, "group_facing")
                                            }
                                        />

                                    </div>

                                    <SingleCheckbox
                                        labelName="行标签"
                                        checkedName="显示"
                                        checked={showText[show_rownames]}
                                        labelNameStyle={{
                                            marginRight: 10
                                        }}
                                        singleBoxStyle={{
                                            marginTop: 25,
                                            marginBottom: 25,
                                            borderTop: "1px solid rgba(0, 0, 0, 0.1)",
                                            paddingTop: 25
                                        }}
                                        checkedChange={e =>
                                            this.selectChange(e.target.checked, "show_rownames")
                                        }
                                    />
                                    <div className={`${showText[show_rownames] ? "" : " hide"}`}>
                                        <CustomColorComponent
                                            colorBg={rownames_fontcolor}
                                            labelName="颜色"
                                            colorClass="rlabelSet-title-color"
                                            customColorStyle={{
                                                marginTop: 25,
                                                paddingLeft: 25
                                            }}
                                            labelNameStyle={{
                                                display: "block",
                                                width: 86,
                                                marginRight: 0
                                            }}
                                            customTemplatStyle={{
                                                width: 210,
                                                background: "#fff"
                                            }}
                                        />
                                        <InputAddonComponent
                                            labelName="字号"
                                            value={rownames_fontsize}
                                            inputAddonStyle={{
                                                paddingLeft: 25,
                                                marginTop: 25,
                                                marginBottom: 25
                                            }}
                                            inputStyle={{
                                                width: 210,
                                                marginLeft: 0
                                            }}
                                            labelNameStyle={{
                                                display: "block",
                                                width: 86
                                            }}
                                            placeholder="取值范围[5-40]，默认值15"
                                            onChange={e =>
                                                this.inputChange(e.target.value, "rownames_fontsize")
                                            }
                                            onBlur={e =>
                                                this.blurChange(e.target.value, "rownames_fontsize")
                                            }
                                        />

                                    </div>


                                    <SingleCheckbox
                                        labelName="列标签"
                                        checkedName="显示"
                                        checked={showText[show_colnames]}
                                        labelNameStyle={{
                                            marginRight: 10
                                        }}
                                        singleBoxStyle={{
                                            marginTop: 25,
                                            marginBottom: 25,
                                            borderTop: "1px solid rgba(0, 0, 0, 0.1)",
                                            paddingTop: 25
                                        }}
                                        checkedChange={e =>
                                            this.selectChange(e.target.checked, "show_colnames")
                                        }
                                    />
                                    <div className={`${showText[show_colnames] ? "" : " hide"}`}>
                                        <CustomColorComponent
                                            colorBg={colnames_fontcolor}
                                            labelName="颜色"
                                            colorClass="clabelSet-title-color"
                                            customColorStyle={{
                                                marginTop: 25,
                                                paddingLeft: 25
                                            }}
                                            labelNameStyle={{
                                                display: "block",
                                                width: 86,
                                                marginRight: 0
                                            }}
                                            customTemplatStyle={{
                                                width: 210,
                                                background: "#fff"
                                            }}
                                        />
                                        <InputAddonComponent
                                            labelName="字号"
                                            value={colnames_fontsize}
                                            inputAddonStyle={{
                                                paddingLeft: 25,
                                                marginTop: 25,
                                                marginBottom: 25
                                            }}
                                            inputStyle={{
                                                width: 210,
                                                marginLeft: 0
                                            }}
                                            labelNameStyle={{
                                                display: "block",
                                                width: 86
                                            }}
                                            placeholder="取值范围[5-40]，默认值15"
                                            onChange={e =>
                                                this.inputChange(e.target.value, "colnames_fontsize")
                                            }
                                            onBlur={e =>
                                                this.blurChange(e.target.value, "colnames_fontsize")
                                            }
                                        />
                                    </div>

                                </Panel>
                                <Panel
                                    key="legendSet"
                                    forceRender={true}
                                    header={
                                        <TooltipComponent content="图例设置" status={updateState} />
                                    }
                                    disabled={storageFn("token") && updateState ? false : true}
                                    style={{
                                        paddingTop: 0
                                    }}
                                >
                                    <SingleCheckbox
                                        labelName="图例"
                                        checkedName="显示"
                                        checked={showText[show_legend]}
                                        labelNameStyle={{
                                            marginRight: 10
                                        }}
                                        singleBoxStyle={{
                                            marginTop: 25,
                                            marginBottom: 25
                                        }}
                                        checkedChange={e =>
                                            this.selectChange(e.target.checked, "show_legend")
                                        }
                                    />
                                    <div className={`${showText[show_legend] ? "" : " hide"}`}>
                                        <InputAddonComponent
                                            labelName="标题"
                                            value={legend_title}
                                            inputAddonStyle={{
                                                paddingLeft: 25,
                                                marginTop: 25,
                                                marginBottom: 25
                                            }}
                                            inputStyle={{
                                                width: 210,
                                                marginLeft: 0
                                            }}
                                            labelNameStyle={{
                                                display: "block",
                                                width: 86
                                            }}
                                            placeholder="请输入图例的标题"
                                            onChange={e =>
                                                this.inputChange(e.target.value, "legend_title")
                                            }
                                        />
                                        <InputAddonComponent
                                            labelName="高度"
                                            value={legend_height}
                                            inputAddonStyle={{
                                                paddingLeft: 25,
                                                marginTop: 25,
                                                marginBottom: 25
                                            }}
                                            inputStyle={{
                                                width: 210,
                                                marginLeft: 0
                                            }}
                                            labelNameStyle={{
                                                display: "block",
                                                width: 86
                                            }}
                                            placeholder="取值范围[30-60]，默认值30"
                                            onChange={e =>
                                                this.inputChange(e.target.value, "legend_height")
                                            }
                                            onBlur={e =>
                                                this.blurChange(e.target.value, "legend_height")
                                            }
                                        />
                                        <RadioWordwrap
                                            value={legend_direction}
                                            labelName="方向"
                                            radioArr={legendDirectiontArr}
                                            radioStyle={{
                                                paddingLeft: 25,
                                                marginTop: 25,
                                                marginBottom: 25
                                            }}
                                            labelNameStyle={{
                                                display: "block",
                                                width: 86,
                                                marginRight: 0
                                            }}
                                            radioChange={value =>
                                                this.selectChange(value, "legend_direction")
                                            }
                                        />
                                        <RadioWordwrap
                                            value={legend_location}
                                            labelName="位置"
                                            radioArr={legendLocatArr}
                                            radioStyle={{
                                                paddingLeft: 25,
                                                marginTop: 25,
                                                marginBottom: 25
                                            }}
                                            labelNameStyle={{
                                                display: "block",
                                                width: 86,
                                                marginRight: 0
                                            }}
                                            radioChange={value =>
                                                this.selectChange(value, "legend_location")
                                            }
                                        />
                                    </div>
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


