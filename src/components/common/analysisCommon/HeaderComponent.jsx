import React from "react";
import { Button, message } from "antd";
import { connect } from "react-redux";
import { bindActionCreators } from "redux";
import { modifyModal } from "../../../redux/actions/modifyModal";
import "../../../style/headerComponent";
// import { history } from "../../../App";
import store from "../../../redux/config/Store";

class HeaderComponent extends React.Component {
  presentationClick = () => {
    // message.warning("敬请期待，暂未上线！");
    // this.props.modifyModalAction(true);
    // history.push("/printPreview");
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
    return (
      <div className="process-header">
        <span className="first-title">{this.props.firstTitle}</span>
        {this.props.secondTitle && <span> / {this.props.secondTitle}</span>}

        <div className="presentation-button">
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
