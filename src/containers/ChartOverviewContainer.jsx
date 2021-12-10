import React, { Component } from "react";
import $ from "jquery";
import BackendNav from "../components/common/BackendNav";
import LeftNavChart from "../components/common/LeftNavChart";
import CloudFile from "../components/common/CloudFile";
import Loginpopup from "../components/common/Loginpopup";
import OwnNotification from "../components/common/OwnNotification";
import ChartRouter from "../routers/ChartRouter";
import { methodsContext } from "./methodsContext";
import { connect } from "react-redux";
import { showPlotTool } from "../redux/actions/ShowPlotTool";
import { bindActionCreators } from "redux";
import { storageFn } from "../utils/utils";
import LeftFloatBox from "./../components/common/LeftFloatBox";
import {
  handleFetchGet,
  handleFetchPut,
  handleFetchPostJson
} from "../request/request";
import "../style/colpick.less";
import "jquery-colpick";
import api from "../fetch/fetch";
import "../utils/jquery.PrintArea.js";
import "../style/backendContainer";
import "../style/plotCommon";

class ChartOverviewContainer extends Component {
  constructor(props) {
    super(props);
    this.state = {
      data: [], //绘图工具总览数据
      plotData: [],
      dataVisible: false,
      cloudState: false, //云端文件
      visibleState: false, //在未登录状态下显示弹出框
      notify: false, //显示通知弹框false：隐藏，true：显示
      plotImg: "", //放大图片
      zoomIn: false, //放大状态
      fileType: "",
      notification: {
        type: "success",
        txt: "",
        position: "top",
        close: true
      },
      backTop: false,
      floatState: false
    };
  }

  componentDidMount() {
    if (location.pathname !== "/chart/chartOverview") {
      this.dashboardFn(`func=&mode=&product=&order=count`);
      this.dashboardFn(`func=&mode=&product=&order=ctime`, "time");
    }
    let backTop = false;

    this.props.history.listen(route => {
      this.floatReload(route.pathname);
    });
    this.floatReload(location.pathname);
    $(window).scroll(() => {
      var scroH = $(document).scrollTop();
      if (scroH >= 650 && location.pathname === "/chart/chartOverview") {
        backTop = true;
      } else {
        backTop = false;
      }
      this.setState({
        backTop
      });
    });
  }

  floatReload = pathname => {
    let floatState = false;
    if (pathname === "/chart/chartOverview") {
      floatState = false;
    } else {
      floatState = true;
    }
    this.setState({
      floatState
    });
  };

  // 绘图工具总览 + 筛选 + 搜索
  dashboardFn = (params, type, searchValue) => {
    handleFetchGet(`${api.dashboard}?${params}`)
      .then(res => {
        let obj = {};
        if (res.status === 200) {
          if (type === "time") {
            obj = {
              data: res.data
            };
            this.props.showPlotToolAction(res.data);
          } else {
            obj = {
              plotData: res.data,
              dataVisible: !res.data.length
            };
          }
          if (type === "search") {
            handleFetchPostJson(api.plot_words, {
              words: searchValue
            })
              .then(({ data }) => {})
              .catch(err => {});
          }
        } else {
          if (type === "time") {
            this.props.showPlotToolAction([]);
          } else {
            dataVisible = {
              dataVisible: false
            };
          }
        }
        this.setState(obj);
      })
      .catch(err => {});
  };

  // 点赞
  thumbsUpFn = (params, search) => {
    handleFetchPut(`${api.thumbs_up}?${search}`, params)
      .then(res => {
        let obj = {};
        if (res.status === 200) {
          obj = {
            plotData: res.data,
            dataVisible: !!res.data.length
          };
        } else {
          obj = {
            plotData: [],
            dataVisible: false
          };
        }
        this.setState(obj);
      })
      .catch(err => {});
  };

  //显示隐藏云端文件
  cloudFn = (index, type) => {
    if (!storageFn("token")) return;
    this.setState(() => ({
      fileType: type ? type : "",
      cloudState: index ? true : false
    }));
  };

  // 显示隐藏弹出框
  showPopupFn = index => {
    if (index) {
      this.setState({
        visibleState: true
      });
    } else {
      this.setState({
        visibleState: false
      });
    }
  };

  // 通知弹框
  notifyFn = (index, val) => {
    if (index === 1) {
      this.setState({
        notify: true,
        notification: {
          type: "fail",
          txt: val,
          position: "top",
          close: true
        }
      });
    } else {
      this.setState({
        notify: false
      });
    }
  };

  // 放大图片方法
  zoomInFn = (index, img) => {
    if (index === 1) {
      this.setState({
        plotImg: img
      });
    } else {
      this.setState({
        zoomIn: true
      });
    }
  };

  // 图片缩小
  zoomOut = () => {
    this.setState({
      zoomIn: false
    });
  };

  render() {
    const {
      data,
      notify,
      zoomIn,
      backTop,
      plotImg,
      fileType,
      plotData,
      cloudState,
      dataVisible,
      visibleState,
      notification,
      floatState
    } = this.state;
    return (
      <div
        style={{ background: "rgba(245, 245, 245, 1)" }}
        className="chart-overview-wrap"
      >
        <LeftFloatBox
          backTopScroll={backTop}
          qrcode={floatState}
          telphone={floatState}
          backTop={floatState}
          subFeedbackStyle={{ fontSize: floatState ? 24 : 30 }}
          feedbackStyle={{
            width: floatState ? 40 : 48,
            height: floatState ? 40 : 48,
            background: floatState ? "#F5F5F5" : "#fff",
            color: floatState ? "#53A9FF" : "#999"
          }}
          fdTooltipStyle={{
            right: floatState ? 44 : 51
          }}
          boxStyle={{
            zIndex: 11,
            bottom: floatState ? 120 : 150
          }}
        />
        {/* 导航栏 */}
        <BackendNav props={this.props} type="chart" isShow={true} />
        {/* 侧边栏 */}
        <div className="left-nav-box">
          {data.length ? <LeftNavChart props={this.props} data={data} /> : ""}
        </div>
        {/* 展示绘图内容 */}
        <methodsContext.Provider
          value={{
            args: {
              dataVisible: dataVisible,
              data: plotData,
              sidebarData: data,
              thumbsUp: this.thumbsUpFn,
              dashboard: this.dashboardFn,
              cloudFile: this.cloudFn,
              showPopup: this.showPopupFn,
              notifyFn: this.notifyFn,
              zoomInFn: this.zoomInFn,
              path: fileType
            }
          }}
        >
          <ChartRouter />
        </methodsContext.Provider>

        {/* 云端文件 */}
        {cloudState ? (
          <CloudFile type={fileType} cloudFile={this.cloudFn} />
        ) : (
          ""
        )}
        {/* 未登录弹框 */}
        {visibleState ? <Loginpopup showPopup={this.showPopupFn} /> : ""}
        {/* 通知弹框 */}
        {notify ? (
          <OwnNotification
            notify={{ ...notification, notifyFn: this.notifyFn }}
          />
        ) : (
          ""
        )}
        {/* 放大 */}
        <div
          onClick={this.zoomOut}
          className={`zoom-in${zoomIn ? " show" : " hide"}`}
        >
          <img src={plotImg} alt="" />
        </div>
      </div>
    );
  }
}

const mapStateToProps = (state, ownProps) => {
  return {
    data: state.menuData.data || []
  };
};

const mapDispatchToProps = (dispatch, ownProps) => {
  return {
    showPlotToolAction: bindActionCreators(showPlotTool, dispatch)
  };
};

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(ChartOverviewContainer);
