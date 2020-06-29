import React from "react";
import { Link } from "react-router-dom";
import { Button, message, Popover } from "antd";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { IconFont } from "../IconFontComponent";
import { modifyModal } from "../../../redux/actions/modifyModal";
import "../../../style/headerComponent";
import { history } from "../../../App";
import store from "../../../redux/config/Store";

class HeaderComponent extends React.Component {
  presentationClick = () => {
    // message.warning("敬请期待，暂未上线！");
    // this.props.modifyModalAction(true);
    // history.push("/printPreview");
    sessionStorage.setItem("template_store", JSON.stringify(store.getState()));
    window.open(
      `/printPreview?project_id=${
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.project_id
      }&type=${
        store.getState().paramData.param_data &&
        store.getState().paramData.param_data.type
      }`,
      "_blank"
    );
  };

  render() {
    console.log(this.props);
    return (
      <div className="process-header">
        <span className="first-title">{this.props.firstTitle}</span>
        {this.props.secondTitle && <span> / {this.props.secondTitle}</span>}

        <div
          className="presentation-button"
          style={{ display: "flex", alignItems: "center", top: 8 }}
        >
          <Popover content="结果目录">
            {/* <Link
              to={{
                pathname: "/project/projectList/detail",
                state: {
                  ...this.props.detail
                }
              }}
              target="_blank"
            > */}
            <div
              className="presentation-button-result"
              onClick={() => {
                // const newWindow = window.open(
                //   "/project/projectList/detail",
                //   "_blank"
                // );
                // newWindow.onload = () =>
                //   newWindow.postMessage("哈哈哈", window.origin);
              }}
            >
              <IconFont icon="icon-results_data" iconClass="pb-result-icon" />
            </div>
            {/* </Link> */}
          </Popover>
          <Button type="primary" onClick={this.presentationClick}>
            生成报告
          </Button>
        </div>
      </div>
    );
  }
}

const mapStateToProps = (state, props) => {
  return {
    visible: state.modifyData.modify_data,
    firstTitle: props.firstTitle,
    second: props.secondTitle
  };
};

const mapDispatchToProps = dispatch => {
  return {
    modifyModalAction: bindActionCreators(modifyModal, dispatch)
  };
};

export default connect(mapStateToProps, mapDispatchToProps)(HeaderComponent);
