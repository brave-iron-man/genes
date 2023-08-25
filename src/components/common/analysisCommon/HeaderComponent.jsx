import React from "react";
import { Button, message, Popover } from "antd";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { IconFont } from "../IconFontComponent";
import { modifyModal } from "@redux/actions";
import ListenTaskComponet from "../../common/ListenTaskComponent";
import { history } from "../../../App";
import "../../../style/headerComponent";
import store from "@/redux/store";

class HeaderComponent extends React.Component {
  presentationClick = () => {
    sessionStorage.setItem("template_store", JSON.stringify(store.getState()));
    window.open(
      `/report/MdReport?project_id=${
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
    return (
      <div className="process-header">
        <span className="first-title">{this.props.firstTitle}</span>
        {this.props.secondTitle && <span> / {this.props.secondTitle}</span>}

        <div
          className="presentation-button"
          style={{ display: "flex", alignItems: "center", top: 8 }}
        >
          <div style={{ position: "absolute", top: -6, right: 100 }}>
            <ListenTaskComponet
              type="diversity"
              project_id={this.props.project_id}
            />
          </div>
          {/* <Popover content="结果目录">
            <div
              className="presentation-button-result"
              onClick={() => {
                if (!store.getState().paramData.param_data) {
                  message.error("项目编号不存在！");
                  return;
                } else {
                  history.push({
                    pathname: "/project/projectList/detail",
                    state: {
                      type: store.getState().paramData.param_data.type,
                      project_id:
                        store.getState().paramData.param_data.project_id,
                      state:""
                    }
                  });
                }
              }}
            >
              <IconFont icon="icon-results_data" iconClass="pb-result-icon" />
            </div>
          </Popover> */}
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
