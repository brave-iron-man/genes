import React, { Component } from "react";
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
import { GETSERIALIZE } from "../request/request";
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
      }
    };
  }

  componentDidMount() {
    this.showplottoolFn();
  }

  // 绘图工具总览
  showplottoolFn = () => {
    GETSERIALIZE(api.showplottool)
      .then(res => {
        if (res.status === 200) {
          this.props.showPlotToolAction(res.data);
          this.setState({
            data: res.data
          });
        }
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
    return (
      <div
        style={{ background: "rgba(245, 245, 245, 1)" }}
        className="chart-overview-wrap"
      >
        {/* 导航栏 */}
        <BackendNav props={this.props} type="chart" isShow={true} />
        {/* 侧边栏 */}
        <div className="left-nav-box">
          {this.state.data.length !== 0 ? (
            <LeftNavChart props={this.props} data={this.state.data} />
          ) : (
            ""
          )}
        </div>
        {/* 展示绘图内容 */}
        <methodsContext.Provider
          value={{
            args: {
              cloudFile: this.cloudFn,
              showPopup: this.showPopupFn,
              notifyFn: this.notifyFn,
              zoomInFn: this.zoomInFn,
              path: this.state.fileType,
            }
          }}
        >
          <ChartRouter />
        </methodsContext.Provider>

        {/* 云端文件 */}
        {this.state.cloudState ? (
          <CloudFile type={this.state.fileType} cloudFile={this.cloudFn} />
        ) : (
          ""
        )}
        {/* 未登录弹框 */}
        {this.state.visibleState ? (
          <Loginpopup showPopup={this.showPopupFn} />
        ) : (
          ""
        )}
        {/* 通知弹框 */}
        {this.state.notify ? (
          <OwnNotification
            notify={{ ...this.state.notification, notifyFn: this.notifyFn }}
          />
        ) : (
          ""
        )}
        {/* 放大 */}
        <div
          onClick={this.zoomOut}
          className={`zoom-in${this.state.zoomIn ? " show" : " hide"}`}
        >
          <img src={this.state.plotImg} alt="" />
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
