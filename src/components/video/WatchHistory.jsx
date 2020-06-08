import React, { PureComponent, Component, Fragment } from "react";
import { Checkbox } from "antd";
import MyCollectionComponent from "./MyCollectionComponent";
import "../../style/myCollection";
export default class MyCollection extends Component {
  render() {
    return (
      <Fragment>
        <MyCollectionComponent type="history" />
      </Fragment>
    );
  }
}
