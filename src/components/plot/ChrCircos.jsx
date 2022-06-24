import React, { Component } from "react";
import { Collapse, Icon, message, Spin, Select } from "antd";
import Zmage from "react-zmage";
import UpdateComponent from "../common/plotCommon/UpdateComponent";
import { IconFont } from "../common/IconFontComponent";


import ChartTitleComponent from "../common/plotCommon/ChartTitleComponent";
import {
    handleFetchGet,
    handleFetchPut,
    handleFetchPostJson
} from "../../request/request";
import { storageFn, columnsData, fontSizeStaticArr } from "../../utils/utils";
import {
    TableModal,
    CloudTitleComponent,
    TooltipComponent,
    SwitchComponnet,
    CustomColorComponent,
    LineStyleComponent,
    NodeSizeInput,
    SelectComponent,
    PureFileUploadComponent,
    TableSubmitComponent,
} from "../common/plotCommon/PlotComponent";

import {
    RadioWordwrap,
    InputAddonComponent,
    SelectIconColumnStyle,

} from "../common/analysisCommon/FormComponent";


import { AdjustmentContainer } from "../common/plotCommon/AdjustmentContainer";

import cloudApi from "../../fetch/newCloudPlot";
import fetch from "../../fetch/fetch";


import $ from "jquery";
import { containStroke } from "echarts-gl";


const { Panel } = Collapse;


let timer = null;
const viewModel = [
    {
        name: "显示",
        value: "true"
    },
    {
        name: "不显示",
        value: "false"
    }
];
const barplotwidth = [
    {
        name: "宽度系数",
        value: "0.5"
    },
    {
        name: "自定义宽度",
        value: " "
    }
];

const colorWayModel = [
    {
        name: "环形",
        value: "1"
    },
    {
        name: "扇形",
        value: "0"
    }
];
const spaceModel = [
    {
        name: "轨道",
        value: "track_margin"
    },
    {
        name: "染色体",
        value: "chr_margin"
    }
];

const colorValue = {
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

const markersArr = [
    {
        name: <IconFont icon="icon-o" style={{ color: "#aaa" }} />,
        value: "scatter"
    },
    {
        name: <IconFont icon="icon-T" style={{ color: "#aaa" }} />,
        value: "triangle"
    },
    {
        name: <IconFont icon="icon-S" style={{ color: "#aaa" }} />,
        value: "square"
    },
    {
        name: <IconFont icon="icon-Wireframe_square" style={{ color: "#aaa" }} />,
        value: "square1"
    },
    {
        name: <IconFont icon="icon-wireframe_circle" style={{ color: "#aaa" }} />,
        value: "scatter1"
    },
    {
        name: <IconFont icon="icon-plus" style={{ color: "#aaa" }} />,
        value: "cross"
    },
    {
        name: <IconFont icon="icon-Wireframe_triangle" style={{ color: "#aaa" }} />,
        value: "triangle1"
    },
    {
        name: <IconFont icon="icon-multiplication_sign" style={{ color: "#aaa" }} />,
        value: "triangle1"
    },
    {
        name: <IconFont icon="icon-asterisk" style={{ color: "#aaa" }} />,
        value: "triangle1"
    }
];
const dirArr = [
    {
        name: "顺时针",
        value: "clockwise"
    },
    {
        name: "环绕",
        value: "inside"
    },
    {
        name: "水平",
        value: "downward"
    },
];
const imageArr = [
    { img: "straigh_line", value: "0" },
    { img: "short_straight_line", value: "10 10" },
    { img: "point", value: "2 2" },
    { img: "dash_dot", value: "10 10 2 2" },
    { img: "long_dash", value: "2 10 2 2" }
];
const lineShapeArr = [];
imageArr.forEach(item => {
    let obj = {};
    obj.name = (
        <img src={require(`../../image/${item.img}.png`)} style={{ width: 180 }} />
    );
    obj.value = item.value;
    lineShapeArr.push(obj);
});
const styleArr = ["ticks", "white", "dark", "whitegrid", "darkgrid"];
const dataSet1 = {
    value1: 'value1'
}


export default class ChrCircos extends Component {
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



        show_axis: "true", //刻度线
        show_text: "true",//标签
        chr_color: "#999",
        chr_facing: "clockwise", //标签朝向
        track_margin: "10", //轨道间距
        chr_margin: "5",//染色体间距
        track_margin: "10",//轨道间距
        track_color: "#4CBAD4",//轨道背景色

        point_shape: "scatter",//散点形状
        point_size: "5",//散点大小
        point_name: "#FF3333",//散点颜色

        line_width: "1",//线宽
        line_dash: "0",//线条类型
        color_name: "#3366FF",//线条颜色

        barplot_width: "0.5",//barplot宽度系数
        color_name: "NPG",//主题配色

        heatmap_border: "#FFFFFF",//格子边框色
        color_name: "NPG",//主题配色


        barSwitch1: false,
        barSwitch2: false,
        barSwitch3: false,
        barSwitch4: false,
        barSwitch5: false,
        barSwitch6: false,



        color_name: "NPG",
        settings_style: "color",
        markersize: 4,
        lineShape: "0",
        space_line_width: 10,
        dataValue: [], //data数据
        data_def: "value",

        dataWidthValue: [],//宽度数据
        data_width: "value3",
    }



    componentDidMount() {
        const { state } = this.props.location;
        if (state && state.project_id) {
            console.log(111);
            this.sampleFn("preview");
            this.resultPreview(state.project_id);
            this.setState({
                project_id: state.project_id
            });
        } else if (sessionStorage.getItem("ChrCircos")) {
            this.setState({
                loading: false,
                ...JSON.parse(sessionStorage.getItem("ChrCircos"))
            });
        } else {
            this.sampleFn("default");
        }
        this.collapseChange(['1'])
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
        sessionStorage.removeItem("ChrCircos");
    }

    // 右侧图表数据、图表调整
    tabFn = index => {
        this.setState({
            tab: index
        });
    };

    // 图表展开折叠
    collapseChange = key => {
        if (key.includes("1")) {
            this.setState({}, () => {
                this.bindColpickMethods(
                    "#chartSet-map-chr-color",
                    "1",
                    "chr_color"
                );
            });
        }
        if (key.includes("2")) {
            this.setState({}, () => {
                this.bindColpickMethods(
                    "#themeSet-title-color",
                    "themeSet",
                    "title_color"
                );
            });
        }
        if (key.includes("xAxisSet")) {
            this.setState({}, () => {
                this.bindColpickMethods(
                    "#xAxisSet-title-color",
                    "xAxisSet",
                    "x_title_color"
                );
            });
        }
        if (key.includes("yAxisSet")) {
            this.setState({}, () => {
                this.bindColpickMethods(
                    "#yAxisSet-title-color",
                    "yAxisSet",
                    "y_title_color"
                );
            });
        }
    };

    bindColpickMethods = (type, obj_name, name) => {
        const obj = this.state;
        console.log($(type).colpick);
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
        handleFetchGet(cloudApi.CircosPlot)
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
        handleFetchGet(`${cloudApi.CircosPlot}/${id}`)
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
                            sessionStorage.setItem("CircosPlot", JSON.stringify(this.state));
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
        const {
            loading,
            plot_data,
            group_show,
            submitState,
            plot_file_path
        } = this.state;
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
        handleFetchPostJson(cloudApi.CircosPlot, {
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
                        groupShow: group_show,
                        project_id: data.project_id,
                        plotImg:
                            data.plot_data.png.preview + "?random=" + new Date().getTime(),
                        submitStatus:
                            plot_data.length && plot_data[0].length !== 2 ? true : false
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
                            sessionStorage.setItem("CircosPlot", JSON.stringify(this.state));
                        }
                    }
                );
            })
            .catch(err => {
                message.error("提交失败！");
                this.setState({
                    submitState: 0,
                    loading: false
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
        handleFetchPut(cloudApi.CircosPlot, {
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
                            sessionStorage.setItem("CircosPlot", JSON.stringify(this.state));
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
        console.log('radio checked', e.target.value);
        this.setState({
            value: e.target.value,
        });
    }

    // 选择类
    selectChange = (value, name, type) => {
        if (name === "x_bins") {
            if (!xRe.test(value)) return;
        }
        this.setState({
            [name]: name === "ci" ? JSON.parse(value) : value
        });
    };

    inputChange = (value, name) => {
        if (name === "s") {
            if (!sRe.test(value)) return;
        } else if (name === "linewidth") {
            if (!lRe.test(value)) return;
        } else if (name === "alpha") {
            if (!opacityRe.test(value)) return;
        }
        this.setState({
            [name]: value
        });
    };

    inputBlur = (value, type) => {
        // if (type === "x_bins" && value < 2) {
        //   this.setState({
        //     [type]: blurObj[type]
        //   });
        // } else
        if (!this.state[type]) {
            this.setState({
                [type]: blurObj[type]
            });
        }
    };
    // 保存参数
    saveArg = () => {
        const {
            tab,
            error,
            loading,
            columns,
            plotImg,
            cloudFile,
            updateTxt,
            submitTxt,
            plot_data,
            project_id,
            dataSource,
            submitState,
            updateState,
            tableVisible,
            sample_path,
            uploadState,
            isFontweight,
            plot_file_path,
            downloadUrl,
            submitStatus,
            groupShow,

            show_axis,
            show_text,
            chr_facing,
            chr_color,



            chartColor,
            settings_style,
            color_name,
            markersize,
            chartParam,
            lineShape,
            axis_line_width,
            space_line_width,
            data_def,


            ...other
        } = this.state;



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
            groupShow,
            markers,
            submitStatus,
            updateTxt,


            show_axis,
            show_text,
            chr_facing,
            chr_color,
            track_color,
            track_margin,
            chr_margin,

            point_shape,
            point_size,
            point_name,

            line_width,
            line_dash,
            color_name,
            barplot_width,

            heatmap_border,

            shading_model,
            barSwitch1,
            barSwitch2,
            barSwitch3,
            barSwitch4,
            barSwitch5,
            barSwitch6,






            axis_line_width,
            space_line_width,
            dataValue,
            dataWidthValue,
            data_def,
            data_width,
            error,
            submitState,
            columns,
            submitTxt,
            dataSource,
            tableVisible,
            lineRegImg,




        } = this.state

        return (
            <div className="plot">
                <div className="plot-content">
                    <div className="plot-content-item1"
                        style={{
                            paddingBottom: 0
                        }}
                    >
                        {/* 绘图标题 */}
                        <CloudTitleComponent
                            helpBool={true}
                            title="Circos图"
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
                                            width: submitStatus ? (groupShow ? "80%" : "65%") : "65%"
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
                            onCancelBtn={true}
                            tooltipStyle={{
                                marginBottom: 10
                            }}
                            tableBoxStyle={{
                                marginTop: 0
                            }}
                            tooltipTxt="下框仅展示部分上传数据"
                            onCancel={() => this.selectChange(true, "tableVisible")}
                        />
                        {/* 示例数据 */}
                        <TableModal
                            title="示例数据"
                            img={lineRegImg}
                            modalStyle={{
                                marginBottom: 15
                            }}
                            visible={tableVisible}
                            modalClass="table-modal-style--width"
                            onCancel={() => this.selectChange(false, "tableVisible")}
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
                                    key="chartSet"
                                    header={
                                        <TooltipComponent content="图表设置" status={updateState} />
                                    }
                                    // disabled={storageFn("token") && updateState ? false : true}
                                    style={{
                                        paddingTop: 0
                                    }}
                                >
                                    <Collapse
                                        defaultActiveKey={['1']}
                                        expandIcon={({ isActive }) => (
                                            <Icon type="caret-right" rotate={isActive ? 90 : 0} />
                                        )}
                                        onChange={key => this.collapseChange(key)} bordered={false}
                                    >
                                        <Panel forceRender={true} className="collapse2" header="外圈设置" key="1" >
                                            <RadioWordwrap
                                                value={show_axis}
                                                labelName="刻度线"
                                                radioArr={viewModel}
                                                radioStyle={{
                                                    // display: group_status ? "flex" : "none",
                                                    paddingLeft: 25,
                                                    marginBottom: 25
                                                }}
                                                labelNameStyle={{
                                                    display: "block",
                                                    width: 86,
                                                    marginRight: 0
                                                }}
                                                radioChange={value =>
                                                    this.selectChange(value, "show_axis")
                                                }
                                            />
                                            {/* 标签设置 */}
                                            <SwitchComponnet
                                                checked={show_text}
                                                labelName="标签设置"
                                                switchChange={checked =>
                                                    this.selectChange(checked, "show_text")
                                                }
                                                switchBoxStyle={{
                                                    marginTop: 24,

                                                }}
                                                labelNameStyle={{
                                                    fontWeight: 600,
                                                    marginRight: 0
                                                }}
                                            />
                                            <div className={`${show_text ? "" : " hide"}`}>
                                                {/* 图表颜色 */}
                                                <CustomColorComponent
                                                    colorBg={chr_color}
                                                    labelName="颜色"
                                                    colorClass="chartSet-map-chr-color"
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
                                                <RadioWordwrap
                                                    value={chr_facing}
                                                    labelName="方向"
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
                                                    radioChange={value => this.selectChange(value, "chr_facing")}
                                                />
                                            </div>

                                        </Panel>
                                        <Panel className="collapse2" header="图层设置" key="2">
                                            <SwitchComponnet
                                                checked={barSwitch1}
                                                labelName="第一层"
                                                switchChange={checked =>
                                                    this.selectChange(checked, "barSwitch1")
                                                }
                                                // switchBoxStyle={{
                                                //     marginTop: 15
                                                // }}
                                                labelNameStyle={{
                                                    fontWeight: 600,
                                                    marginRight: 0
                                                }}
                                            />
                                            <div className={`${barSwitch1 ? "" : " hide"}`}>
                                                {/* <MultiCheckedIconComponent
                                                labelName="图表类型"
                                                imgArr={imgArr}
                                                labelNameStyle={{
                                                    display: "block",
                                                    width: 86,
                                                    marginRight: 20
                                                }}
                                                multiCheckedIconStyle={{
                                                    paddingLeft: 25,
                                                    marginTop: 25,
                                                    marginBottom: 25
                                                }}
                                                multiChange={this.selectChartChange}
                                            /> */}

                                                <SelectComponent
                                                    labelName="数据"
                                                    value={data_def}
                                                    selectArr={dataValue}
                                                    selectBox={{
                                                        paddingLeft: 25,
                                                        marginTop: 25
                                                    }}
                                                    selectStyle={{
                                                        width: 230,
                                                        height: 32
                                                    }}
                                                    labelNameStyle={{
                                                        display: "block",
                                                        width: 86,
                                                        marginRight: 0
                                                    }}
                                                    selectChange={value => this.selectChange(value, "gg_theme")}
                                                />
                                                <SelectIconColumnStyle
                                                    value={colorValue[color_name]}
                                                    labelName="热图颜色"
                                                    colorBool={true}
                                                    selectChartChange={value =>
                                                        this.selectChange(value, "color_name")
                                                    }
                                                    selectBoxStyle={{
                                                        marginTop: 25,
                                                        paddingLeft: 25,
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
                                                    colorClass="chartSet-first-sideline-color"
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
                                            </div>



                                            <SwitchComponnet
                                                checked={barSwitch2}
                                                labelName="第二层"
                                                switchChange={checked =>
                                                    this.selectChange(checked, "barSwitch2")
                                                }
                                                switchBoxStyle={{
                                                    marginTop: 15,
                                                    paddingTop: 25,
                                                    borderTop: '1px solid #d9d9d9'
                                                }}
                                                labelNameStyle={{
                                                    fontWeight: 600,
                                                    marginRight: 0
                                                }}
                                            />
                                            <div className={`${barSwitch2 ? "" : " hide"}`}>
                                                <CustomColorComponent
                                                    colorBg={point_name}
                                                    labelName="颜色"
                                                    colorClass="chartSet-map-sideline-color"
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
                                                <SelectComponent
                                                    labelName="形状"
                                                    value={point_shape}
                                                    selectArr={markersArr}
                                                    labelNameStyle={{
                                                        display: "inline-block",
                                                        width: 86,
                                                        marginRight: 0
                                                    }}
                                                    selectStyle={{
                                                        width: 210
                                                    }}
                                                    selectBox={{
                                                        marginTop: 25,
                                                        paddingLeft: 25
                                                    }}
                                                    selectChange={value => this.selectChange(value, "point_shape")}
                                                />
                                                <InputAddonComponent
                                                    labelName="大小"
                                                    value={point_size}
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
                                                        width: 86,
                                                    }}
                                                    placeholder="取值范围[1-10]，默认值5"
                                                    onChange={e =>
                                                        this.inputChange(e.target.value, "point_size")
                                                    }
                                                />
                                            </div>

                                            <SwitchComponnet
                                                checked={barSwitch3}
                                                labelName="第三层"
                                                switchChange={checked =>
                                                    this.selectChange(checked, "barSwitch3")
                                                }
                                                switchBoxStyle={{
                                                    marginTop: 15,
                                                    paddingTop: 25,
                                                    borderTop: '1px solid #d9d9d9'
                                                }}
                                                labelNameStyle={{
                                                    fontWeight: 600,
                                                    marginRight: 0
                                                }}
                                            />
                                            <div className={`${barSwitch3 ? "" : " hide"}`}>
                                                <CustomColorComponent
                                                    colorBg={color_name}
                                                    labelName="颜色"
                                                    colorClass="chartSet-map-sideline-color"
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
                                                <LineStyleComponent
                                                    value={line_dash}
                                                    selectChange={value =>
                                                        this.selectChange(value, "line_dash")
                                                    }
                                                    labelNameStyle={{
                                                        marginRight: 30
                                                    }}
                                                    selectStyle={{
                                                        width: 210
                                                    }}
                                                />
                                                <NodeSizeInput
                                                    endMax={10}
                                                    step={1}
                                                    sliderMax={10}
                                                    labelName="线条粗细"
                                                    sliderValue={Number(line_width)}
                                                    sliderChange={value =>
                                                        this.selectChange(value, "line_width", "slider")
                                                    }
                                                    inputValue={line_width.toString()}
                                                    inputBlur={e =>
                                                        this.inputBlur(e.target.value, "line_width")
                                                    }
                                                    inputChange={e =>
                                                        this.inputChange(
                                                            e.target.value,
                                                            "line_width",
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
                                                        marginRight: 0
                                                    }}
                                                    inputStyle={{ width: 62 }}
                                                    sliderStyle={{
                                                        width: 225
                                                    }}
                                                    inputWrapStyle={{
                                                        width: 225
                                                    }}
                                                />
                                            </div>


                                            <SwitchComponnet
                                                checked={barSwitch4}
                                                labelName="第四层"
                                                switchChange={checked =>
                                                    this.selectChange(checked, "barSwitch4")
                                                }
                                                switchBoxStyle={{
                                                    marginTop: 15,
                                                    paddingTop: 25,
                                                    borderTop: '1px solid #d9d9d9'
                                                }}
                                                labelNameStyle={{
                                                    fontWeight: 600,
                                                    marginRight: 0
                                                }}
                                            />
                                            <div className={`${barSwitch4 ? "" : " hide"}`}>
                                                <SelectIconColumnStyle
                                                    value={colorValue[color_name]}
                                                    labelName="柱形颜色"
                                                    colorBool={true}
                                                    selectChartChange={value =>
                                                        this.selectChange(value, "color_name")
                                                    }
                                                    selectBoxStyle={{
                                                        marginTop: 25,
                                                        paddingLeft: 25,
                                                    }}
                                                    selectStyle={{
                                                        width: 190
                                                    }}
                                                    labelNameStyle={{
                                                        marginRight: 30
                                                    }}
                                                />
                                                <RadioWordwrap
                                                    value={barplot_width}
                                                    labelName="宽度"
                                                    radioArr={barplotwidth}
                                                    radioStyle={{
                                                        // display: group_status ? "flex" : "none",
                                                        paddingLeft: 25,
                                                        marginBottom: 25,
                                                        paddingTop: 25,
                                                    }}
                                                    labelNameStyle={{
                                                        display: "block",
                                                        width: 86,
                                                        marginRight: 0
                                                    }}
                                                    radioChange={value =>
                                                        this.selectChange(value, "barplot_width")
                                                    }
                                                />
                                                <div>
                                                    <InputAddonComponent
                                                        labelName=" "
                                                        value={barplot_width}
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
                                                            width: 86,
                                                        }}
                                                        placeholder="取值范围[0-1]，默认值0.5"
                                                        onChange={e =>
                                                            this.inputChange(e.target.value, "barplot_width")
                                                        }
                                                    />
                                                </div>
                                                <div>
                                                    <SelectComponent
                                                        labelName=" "
                                                        value={data_width}
                                                        selectArr={dataWidthValue}
                                                        selectBox={{
                                                            paddingLeft: 25,
                                                            marginTop: 25
                                                        }}
                                                        selectStyle={{
                                                            width: 230,
                                                            height: 32
                                                        }}
                                                        labelNameStyle={{
                                                            display: "block",
                                                            width: 86,
                                                            marginRight: 0
                                                        }}
                                                        selectChange={value => this.selectChange(value, "gg_theme")}
                                                    />
                                                </div>
                                            </div>

                                            <SwitchComponnet
                                                checked={barSwitch5}
                                                labelName="第五层"
                                                switchChange={checked =>
                                                    this.selectChange(checked, "barSwitch5")
                                                }
                                                switchBoxStyle={{
                                                    marginTop: 15,
                                                    paddingTop: 25,
                                                    borderTop: '1px solid #d9d9d9'
                                                }}
                                                labelNameStyle={{
                                                    fontWeight: 600,
                                                    marginRight: 0
                                                }}
                                            />
                                            <div className={`${barSwitch5 ? "" : " hide"}`}>
                                                <CustomColorComponent
                                                    colorBg={point_name}
                                                    labelName="颜色"
                                                    colorClass="chartSet-map-sideline-color"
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
                                                <SelectComponent
                                                    labelName="形状"
                                                    value={point_shape}
                                                    selectArr={markersArr}
                                                    labelNameStyle={{
                                                        display: "inline-block",
                                                        width: 86,
                                                        marginRight: 0
                                                    }}
                                                    selectStyle={{
                                                        width: 210
                                                    }}
                                                    selectBox={{
                                                        marginTop: 25,
                                                        paddingLeft: 25
                                                    }}
                                                    selectChange={value => this.selectChange(value, "point_shape")}
                                                />
                                                <InputAddonComponent
                                                    labelName="大小"
                                                    value={point_size}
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
                                                        width: 86,
                                                        marginRight: 0
                                                    }}
                                                    placeholder="取值范围[1-10]，默认值5"
                                                    onChange={e =>
                                                        this.inputChange(e.target.value, "point_size")
                                                    }
                                                />
                                            </div>

                                            <SwitchComponnet
                                                checked={barSwitch6}
                                                labelName="第六层"
                                                switchChange={checked =>
                                                    this.selectChange(checked, "barSwitch6")
                                                }
                                                switchBoxStyle={{
                                                    marginTop: 15,
                                                    paddingTop: 25,
                                                    borderTop: '1px solid #d9d9d9'
                                                }}
                                                labelNameStyle={{
                                                    fontWeight: 600,
                                                    marginRight: 0
                                                }}
                                            />
                                            <div className={`${barSwitch6 ? "" : " hide"}`}>
                                                <SelectIconColumnStyle
                                                    value={colorValue[color_name]}
                                                    labelName="柱形颜色"
                                                    colorBool={true}
                                                    selectChartChange={value =>
                                                        this.selectChange(value, "color_name")
                                                    }
                                                    selectBoxStyle={{
                                                        marginTop: 25,
                                                        paddingLeft: 25,
                                                    }}
                                                    selectStyle={{
                                                        width: 190,
                                                        marginLeft: 0
                                                    }}
                                                    labelNameStyle={{
                                                        marginRight: 30
                                                    }}
                                                />
                                                <RadioWordwrap
                                                    value={barplot_width}
                                                    labelName="宽度"
                                                    radioArr={barplotwidth}
                                                    radioStyle={{
                                                        // display: group_status ? "flex" : "none",
                                                        paddingLeft: 25,
                                                        marginBottom: 25,
                                                        paddingTop: 25,
                                                    }}
                                                    labelNameStyle={{
                                                        display: "block",
                                                        width: 86,
                                                        marginRight: 0
                                                    }}
                                                    radioChange={value =>
                                                        this.selectChange(value, "barplot_width")
                                                    }
                                                />
                                                <div>
                                                    <InputAddonComponent
                                                        labelName=" "
                                                        value={barplot_width}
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
                                                            width: 86,
                                                        }}
                                                        placeholder="取值范围[0-1]，默认值0.5"
                                                        onChange={e =>
                                                            this.inputChange(e.target.value, "barplot_width")
                                                        }
                                                    />
                                                </div>
                                                <div>
                                                    <SelectComponent
                                                        labelName=" "
                                                        value={data_width}
                                                        selectArr={dataWidthValue}
                                                        selectBox={{
                                                            paddingLeft: 25,
                                                            marginTop: 25
                                                        }}
                                                        selectStyle={{
                                                            width: 230,
                                                            height: 32
                                                        }}
                                                        labelNameStyle={{
                                                            display: "block",
                                                            width: 86,
                                                            marginRight: 0
                                                        }}
                                                        selectChange={value => this.selectChange(value, "gg_theme")}
                                                    />
                                                </div>
                                            </div>


                                        </Panel>
                                        <Panel className="collapse2" header="背景设置" key="3">
                                            <RadioWordwrap
                                                value={shading_model}
                                                labelName="着色方式"
                                                radioArr={colorWayModel}
                                                radioStyle={{
                                                    // display: group_status ? "flex" : "none",
                                                    paddingLeft: 25,
                                                    marginBottom: 25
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
                                                colorBg={track_color}
                                                labelName="  "
                                                colorClass="chartSet-map-sideline-color"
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

                                        </Panel>
                                        <Panel className="collapse2" header="间距设置" key="4">
                                            <RadioWordwrap
                                                value={track_margin}
                                                labelName="间距"
                                                radioArr={spaceModel}
                                                radioStyle={{
                                                    // display: group_status ? "flex" : "none",
                                                    paddingLeft: 25,
                                                    marginBottom: 25
                                                }}
                                                labelNameStyle={{
                                                    display: "block",
                                                    width: 86,
                                                    marginRight: 0
                                                }}
                                                radioChange={value =>
                                                    this.selectChange(value, "track_margin")
                                                }
                                            />
                                            {/* 轨道间距 */}
                                            <div>
                                                <NodeSizeInput
                                                    endMax={20}
                                                    step={1}
                                                    sliderMax={20}
                                                    labelName="   "
                                                    sliderValue={Number(track_margin)}
                                                    sliderChange={value =>
                                                        this.selectChange(value, "track_margin", "slider")
                                                    }
                                                    inputValue={space_line_width.toString()}
                                                    inputBlur={e =>
                                                        this.inputBlur(e.target.value, "track_margin")
                                                    }
                                                    inputChange={e =>
                                                        this.inputChange(
                                                            e.target.value,
                                                            "track_margin",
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
                                                        marginRight: 0
                                                    }}
                                                    inputStyle={{ width: 62 }}
                                                    sliderStyle={{
                                                        width: 225
                                                    }}
                                                    inputWrapStyle={{
                                                        width: 225
                                                    }}
                                                />
                                            </div>
                                            {/* 染色体间距 */}
                                            <div>
                                                <NodeSizeInput
                                                    startMin={5}
                                                    endMax={50}
                                                    step={1}
                                                    sliderMin={5}
                                                    sliderMax={50}
                                                    labelName="   "
                                                    sliderValue={Number(chr_margin)}
                                                    sliderChange={value =>
                                                        this.selectChange(value, "chr_margin", "slider")
                                                    }
                                                    inputValue={space_line_width.toString()}
                                                    inputBlur={e =>
                                                        this.inputBlur(e.target.value, "chr_margin")
                                                    }
                                                    inputChange={e =>
                                                        this.inputChange(
                                                            e.target.value,
                                                            "chr_margin",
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
                                                        marginRight: 0
                                                    }}
                                                    inputStyle={{ width: 62 }}
                                                    sliderStyle={{
                                                        width: 225
                                                    }}
                                                    inputWrapStyle={{
                                                        width: 225
                                                    }}
                                                />
                                            </div>
                                        </Panel>

                                    </Collapse>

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

